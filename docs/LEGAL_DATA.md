# State legal data

Declaro answers from two layers of reference material:

1. **Nationwide law** (`app/lib/law/federal.ts`): constitutional rights, immigration, federal benefits, fair housing, wage and hour, and debt-collection rules that apply in every state.
2. **State profiles** (this table): facts researched in November 2026 for all 50 states and DC, each checked against a page that was actually fetched (statute text, court or agency sites, the US Department of Labor, and similar). Raw research, with source URLs and notes on what could not be confirmed, is in `data/state-law/`.

Only checked facts are given to the AI. Where a fact is missing, Declaro gives the nationwide rule and tells the person to check with local legal aid rather than guessing. County and city rules (rent control, local minimum wages, right to counsel) vary too much to list fully; Declaro asks where the person lives and points them to local help.

Re-run research and `node scripts/build-state-index.mjs` at least once a year, and after major legislative sessions.

| State | Eviction notice | Lockouts illegal | Deposit return | Small claims | Protective order | Min. wage | ICE cooperation | Driver's license | Tuition | Legal aid | Checked facts |
| --- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | ---: |
| Alaska | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | – | ✓ | – | – | 12 |
| Alabama | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | – | – | 12 |
| Arkansas | ✓ | ✓ | ✓ | ✓ | – | – | ✓ | ✓ | – | – | 9 |
| Arizona | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | – | 14 |
| California | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | – | 13 |
| Colorado | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | – | 13 |
| Connecticut | ✓ | – | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | – | 12 |
| District of Columbia | ✓ | – | ✓ | ✓ | ✓ | ✓ | – | ✓ | – | – | 9 |
| Delaware | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | – | – | 11 |
| Florida | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | – | 13 |
| Georgia | – | ✓ | – | – | – | ✓ | ✓ | ✓ | – | ✓ | 6 |
| Hawaii | – | – | – | ✓ | ✓ | ✓ | – | – | – | – | 8 |
| Iowa | ✓ | ✓ | ✓ | ✓ | – | ✓ | ✓ | ✓ | – | – | 10 |
| Idaho | – | – | – | – | – | ✓ | – | ✓ | – | – | 3 |
| Illinois | – | – | – | – | – | ✓ | ✓ | ✓ | ✓ | – | 5 |
| Indiana | – | – | – | – | – | ✓ | ✓ | ✓ | – | ✓ | 5 |
| Kansas | ✓ | ✓ | ✓ | – | – | ✓ | ✓ | ✓ | ✓ | ✓ | 10 |
| Kentucky | ✓ | ✓ | – | – | – | ✓ | – | ✓ | – | ✓ | 6 |
| Louisiana | – | – | – | – | – | ✓ | – | ✓ | – | – | 2 |
| Massachusetts | ✓ | ✓ | ✓ | ✓ | – | ✓ | – | ✓ | – | – | 7 |
| Maryland | ✓ | – | ✓ | ✓ | – | ✓ | ✓ | – | – | – | 7 |
| Maine | ✓ | – | – | ✓ | – | ✓ | – | ✓ | – | – | 6 |
| Michigan | ✓ | ✓ | – | – | – | ✓ | – | – | – | – | 4 |
| Minnesota | ✓ | ✓ | ✓ | – | – | ✓ | – | ✓ | – | – | 5 |
| Missouri | – | – | ✓ | ✓ | – | ✓ | – | – | – | – | 4 |
| Mississippi | – | – | – | ✓ | – | ✓ | – | – | – | – | 2 |
| Montana | ✓ | – | ✓ | ✓ | – | ✓ | – | – | – | – | 4 |
| North Carolina | ✓ | – | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | – | – | 12 |
| North Dakota | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | – | – | 12 |
| Nebraska | ✓ | – | ✓ | – | – | ✓ | – | – | ✓ | – | 5 |
| New Hampshire | ✓ | ✓ | ✓ | ✓ | – | ✓ | – | – | – | – | 7 |
| New Jersey | – | ✓ | ✓ | ✓ | – | ✓ | ✓ | ✓ | – | ✓ | 12 |
| New Mexico | ✓ | ✓ | – | ✓ | ✓ | ✓ | ✓ | ✓ | – | ✓ | 12 |
| Nevada | – | ✓ | ✓ | ✓ | – | ✓ | – | – | – | – | 6 |
| New York | ✓ | ✓ | ✓ | ✓ | – | ✓ | ✓ | ✓ | – | – | 13 |
| Ohio | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | – | – | 12 |
| Oklahoma | ✓ | ✓ | ✓ | ✓ | – | ✓ | ✓ | ✓ | ✓ | – | 10 |
| Oregon | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | – | – | 13 |
| Pennsylvania | ✓ | – | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | – | – | 11 |
| Rhode Island | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | – | ✓ | 13 |
| South Carolina | – | ✓ | ✓ | ✓ | ✓ | ✓ | – | ✓ | ✓ | – | 11 |
| South Dakota | – | ✓ | ✓ | ✓ | ✓ | ✓ | – | ✓ | ✓ | – | 12 |
| Tennessee | – | ✓ | – | – | – | ✓ | ✓ | ✓ | ✓ | – | 6 |
| Texas | – | ✓ | ✓ | – | ✓ | ✓ | – | ✓ | – | – | 6 |
| Utah | – | – | ✓ | ✓ | – | ✓ | – | ✓ | ✓ | – | 5 |
| Virginia | – | – | ✓ | ✓ | ✓ | ✓ | – | – | ✓ | – | 9 |
| Vermont | – | ✓ | ✓ | – | ✓ | ✓ | – | ✓ | – | – | 8 |
| Washington | – | ✓ | ✓ | ✓ | – | ✓ | ✓ | ✓ | ✓ | – | 8 |
| Wisconsin | – | – | ✓ | ✓ | – | ✓ | – | ✓ | ✓ | – | 8 |
| West Virginia | – | – | – | – | – | ✓ | ✓ | ✓ | ✓ | – | 5 |
| Wyoming | – | ✓ | – | – | ✓ | ✓ | – | – | ✓ | – | 8 |

✓ = checked against a fetched page. – = not yet confirmed (Declaro uses nationwide rules and refers to legal aid).
