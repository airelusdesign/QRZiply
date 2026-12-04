interface AdSlotProps {
  slotId: string;
  label?: string;
}

/**
 * Reserved-space AdSense container per Section 13.1.
 * Placed only below the generator, between content sections, or in footer/sub-task areas.
 * Fixed min-height prevents layout shift (CLS = 0) when ads load.
 */
export default function AdSlot({ slotId, label = "Advertisement" }: AdSlotProps) {
  return (
    <aside
      aria-label={label}
      data-ad-slot={slotId}
      className="no-print mx-auto my-8 flex min-h-[100px] w-full max-w-[970px] items-center justify-center rounded-[12px] border border-dashed border-[#E2E8F0] bg-[#F8FAFC] px-4 py-3 text-[13px] text-[#64748B]"
    >
      <span>Ad space reserved ({slotId}) — generator remains 100% free</span>
    </aside>
  );
}
