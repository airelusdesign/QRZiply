import test from "node:test";
import assert from "node:assert/strict";
import { buildPayload } from "../lib/payloads.ts";
import { DEFAULT_DESIGN, DEFAULT_FIELDS, QR_TEMPLATES } from "../lib/presets.ts";
import { getDesignContrastRatio } from "../lib/qr-render.ts";
import type { QRFields } from "../lib/types.ts";

function withFields(overrides: Partial<QRFields>): QRFields {
  return { ...DEFAULT_FIELDS, ...overrides };
}

test("FR-01 URL: prepends https:// and appends UTM params cleanly", () => {
  const res1 = buildPayload("url", withFields({ url: "example.com/menu" }));
  assert.equal(res1.valid, true);
  assert.equal(res1.payload, "https://example.com/menu");

  const res2 = buildPayload(
    "url",
    withFields({
      url: "https://example.com/menu?ref=1",
      utmSource: "poster",
      utmMedium: "print",
    })
  );
  assert.equal(res2.valid, true);
  assert.equal(
    res2.payload,
    "https://example.com/menu?ref=1&utm_source=poster&utm_medium=print"
  );

  const bad = buildPayload("url", withFields({ url: "not a url" }));
  assert.equal(bad.valid, false);
  assert.ok(bad.error);
});

test("FR-01 URL: punycode encodes internationalised domains", () => {
  const res = buildPayload("url", withFields({ url: "https://münchen.de/info" }));
  assert.equal(res.valid, true);
  assert.equal(res.payload, "https://xn--mnchen-3ya.de/info");
});

test("FR-02 Text: preserves line breaks and emoji", () => {
  const txt = "Hello\nWorld 😊";
  const res = buildPayload("text", withFields({ text: txt }));
  assert.equal(res.valid, true);
  assert.equal(res.payload, txt);
});

test("FR-03 Wi-Fi: escapes special characters and omits P for nopass", () => {
  const res = buildPayload(
    "wifi",
    withFields({
      wifiSsid: 'Cafe;Main:1',
      wifiPassword: 'pass\\word,"test',
      wifiEncryption: "WPA",
      wifiHidden: true,
    })
  );
  assert.equal(res.valid, true);
  assert.equal(
    res.payload,
    'WIFI:T:WPA;S:Cafe\\;Main\\:1;P:pass\\\\word\\,\\"test;H:true;;'
  );

  const openRes = buildPayload(
    "wifi",
    withFields({
      wifiSsid: "GuestNet",
      wifiPassword: "ignored",
      wifiEncryption: "nopass",
      wifiHidden: false,
    })
  );
  assert.equal(openRes.valid, true);
  assert.equal(openRes.payload, "WIFI:T:nopass;S:GuestNet;;");
});

test("FR-04 Email: URL encodes subject and body, omits empty", () => {
  const res = buildPayload(
    "email",
    withFields({
      emailTo: "hello@example.com",
      emailSubject: "Menu & Hours?",
      emailBody: "Line 1\nLine 2",
    })
  );
  assert.equal(res.valid, true);
  assert.equal(
    res.payload,
    "mailto:hello@example.com?subject=Menu%20%26%20Hours%3F&body=Line%201%0ALine%202"
  );
});

test("FR-05 Phone & FR-06 SMS: normalises phone and handles empty SMS", () => {
  const phone = buildPayload("phone", withFields({ phone: "+880 1712-345678" }));
  assert.equal(phone.valid, true);
  assert.equal(phone.payload, "tel:+8801712345678");

  const badPhone = buildPayload("phone", withFields({ phone: "+880 ABC" }));
  assert.equal(badPhone.valid, false);

  const smsEmpty = buildPayload("sms", withFields({ smsPhone: "+880 1712-345678" }));
  assert.equal(smsEmpty.valid, true);
  assert.equal(smsEmpty.payload, "SMSTO:+8801712345678");

  const smsMsg = buildPayload(
    "sms",
    withFields({ smsPhone: "+880 1712-345678", smsMessage: "Hi: there" })
  );
  assert.equal(smsMsg.valid, true);
  assert.equal(smsMsg.payload, "SMSTO:+8801712345678:Hi: there");
});

test("FR-07 vCard: builds 3.0 with CRLF and escapes", () => {
  const res = buildPayload(
    "vcard",
    withFields({
      vcardFirstName: "Tariq",
      vcardLastName: "Hasan",
      vcardMobile: "+880 1712-345678",
      vcardStreet: "12, Main; Rd",
    })
  );
  assert.equal(res.valid, true);
  assert.ok(res.payload.startsWith("BEGIN:VCARD\r\nVERSION:3.0\r\n"));
  assert.ok(res.payload.includes("TEL;TYPE=CELL:+8801712345678\r\n"));
  assert.ok(res.payload.includes("ADR;TYPE=WORK:;;12\\, Main\\; Rd;;;;\r\n"));
  assert.ok(res.payload.endsWith("END:VCARD"));
});

test("FR-08 Location: 6-decimal precision and bounds validation", () => {
  const res = buildPayload(
    "location",
    withFields({
      locationLat: "23.810300",
      locationLng: "90.412500",
      locationLabel: "Dhaka Office",
    })
  );
  assert.equal(res.valid, true);
  assert.equal(res.payload, "geo:23.810300,90.412500?q=Dhaka%20Office");

  const bad = buildPayload(
    "location",
    withFields({ locationLat: "95", locationLng: "90" })
  );
  assert.equal(bad.valid, false);
});

test("FR-09 Event: UTC basic format and all-day mode", () => {
  const allDay = buildPayload(
    "event",
    withFields({
      eventTitle: "Launch, Day",
      eventStartDate: "2026-12-20",
      eventEndDate: "2026-12-20",
      eventAllDay: true,
    })
  );
  assert.equal(allDay.valid, true);
  assert.ok(allDay.payload.includes("SUMMARY:Launch\\, Day"));
  assert.ok(allDay.payload.includes("DTSTART;VALUE=DATE:20261220"));

  const badOrder = buildPayload(
    "event",
    withFields({
      eventTitle: "Meeting",
      eventStartDate: "2026-12-20",
      eventStartTime: "14:00",
      eventEndDate: "2026-12-20",
      eventEndTime: "13:00",
      eventAllDay: false,
    })
  );
  assert.equal(badOrder.valid, false);
});

test("BUG 2: All 12 QR_TEMPLATES maintain >= 3.0:1 contrast ratio", () => {
  for (const tpl of QR_TEMPLATES) {
    const merged = { ...DEFAULT_DESIGN, ...tpl.design };
    const ratio = getDesignContrastRatio(merged);
    assert.ok(
      ratio >= 3.0,
      `Template "${tpl.name}" has low contrast ${ratio.toFixed(2)}:1 (< 3.0:1)`
    );
  }
});
