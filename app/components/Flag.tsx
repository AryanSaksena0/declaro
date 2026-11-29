import {
  AF, AL, AM, BA, BD, BR, CD, CN, DE, ER, ET, FR, GE, GR, HK, HT, ID, IL, IN, IT, JP, KE, KH, KR, LA,
  MM, MX, NG, NP, PH, PK, PL, RO, RS, RU, RW, SA, SO, TH, TR, UA, US, UZ, VN,
} from "country-flag-icons/react/3x2";

const FLAGS: Record<string, typeof US> = {
  AF, AL, AM, BA, BD, BR, CD, CN, DE, ER, ET, FR, GE, GR, HK, HT, ID, IL, IN, IT, JP, KE, KH, KR, LA,
  MM, MX, NG, NP, PH, PK, PL, RO, RS, RU, RW, SA, SO, TH, TR, UA, US, UZ, VN,
};

/** A small rounded flag. Languages without a single country get a neutral globe. */
export function Flag({ code, className = "h-5 w-[30px]" }: { code: string; className?: string }) {
  const Svg = FLAGS[code];
  if (!Svg) {
    return (
      <span aria-hidden className={`inline-grid shrink-0 place-items-center rounded-[4px] bg-paper-2 text-muted ring-1 ring-black/10 ${className}`}>
        <svg viewBox="0 0 24 24" className="h-[70%] w-[70%]" fill="none" stroke="currentColor" strokeWidth="1.6">
          <circle cx="12" cy="12" r="9" />
          <path d="M3 12h18M12 3c2.5 2.7 3.8 5.7 3.8 9s-1.3 6.3-3.8 9c-2.5-2.7-3.8-5.7-3.8-9S9.5 5.7 12 3z" />
        </svg>
      </span>
    );
  }
  return <Svg aria-hidden className={`shrink-0 overflow-hidden rounded-[4px] ring-1 ring-black/10 ${className}`} />;
}
