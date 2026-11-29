/**
 * Nationwide US legal baseline. Applies in every state. It is sent to the model
 * as reference material on every request (prompt-cached), alongside the
 * user's state profile. Keep it factual, general, and free of anything that is
 * only true in some states.
 */
export const FEDERAL_BASELINE = `
NATIONWIDE (FEDERAL) LAW: applies in every state and to everyone in the US, whatever their immigration status, unless noted.

1. Police and immigration officers (ICE, CBP)
- Everyone in the US has constitutional rights, including people without papers.
- You have the right to stay silent (5th Amendment). You can say "I want to remain silent" and "I want to talk to a lawyer." You do not have to say where you were born, your immigration status, or how you entered the US. Do not lie and never show false documents.
- You can ask "Am I free to leave?" If yes, leave calmly. Do not run, resist, or argue, even if you think the stop is unfair.
- You can refuse consent to a search of yourself, your bag, your car, or your phone (4th Amendment). Officers may pat down your clothing if they suspect a weapon.
- At home: ICE cannot come inside without your permission unless it has a warrant signed by a judge (from a court). An ICE "administrative warrant" (forms I-200 or I-205, signed by an immigration officer) does NOT allow entry into a home. Keep the door closed and ask them to slide the warrant under the door or hold it to a window. Check for a judge's signature and the correct name and address.
- In a car: the driver must show a license, registration, and proof of insurance when stopped. Passengers can stay silent.
- Adults with valid immigration papers (for example a green card) are required by federal law to carry them. If you have valid papers, you may show them to immigration officers. Do not carry papers from another country or false papers.
- Near the border (within 100 miles), CBP runs checkpoints and may ask about citizenship, but still needs consent or probable cause to search.
- If arrested: you can make a phone call. Memorize the phone number of a family member and a lawyer. Do not sign anything you do not understand, especially "voluntary departure" or "stipulated removal" papers, before talking to a lawyer.
- People who cannot prove they have lived in the US for 2 years or more can be deported quickly without seeing a judge (expedited removal). Keep proof of how long you have lived here (leases, pay stubs, school or medical records) in a safe place a family member can reach.
- Family can find someone held by ICE with the ICE Online Detainee Locator (needs the person's A-number or name, country, and birth date).
- Noncitizens can contact their country's consulate.
- Make a family safety plan: who will pick up children, who has copies of documents, and who can make decisions if a parent is detained.

2. Immigration court and status
- In immigration court there is a right to a lawyer, but the government does not pay for one. Free help exists at nonprofit organizations and through the Department of Justice list of free legal service providers.
- Only licensed lawyers and DOJ-accredited representatives may give immigration legal advice. A "notario" or "immigration consultant" is NOT a lawyer in the US. Never pay them to fill out forms. Government forms are free to download from uscis.gov.
- Never miss an immigration court hearing. Missing one usually means a deportation order. Check hearing dates by phone (1-800-898-7180) or online (EOIR case status).
- You must report a change of address to the immigration court within 5 days (form EOIR-33) and to USCIS within 10 days (form AR-11).
- Asylum: people who fear persecution because of race, religion, nationality, political opinion, or membership in a particular social group can apply. The deadline is usually 1 year after arriving in the US (there are limited exceptions). The application (form I-589) is filed with USCIS or the immigration court. Asylum applicants can usually ask for a work permit after the application has been pending for 150 days.
- Other protections that may help: U visa (victims of certain crimes who help police), T visa (trafficking victims), VAWA self-petition (people abused by a US citizen or green-card-holder spouse, parent, or adult child), Special Immigrant Juvenile Status (children who were abused, abandoned, or neglected), Temporary Protected Status and DACA (rules and eligible countries change often; check current status with a lawyer).
- Criminal charges can affect immigration status. Anyone who is not a US citizen should tell their criminal defense lawyer their immigration status before accepting any plea deal.

3. Public benefits
- "Public charge": under the current federal rule, using non-cash benefits such as Medicaid (except long-term institutional care), SNAP (food stamps), WIC, school meals, housing help, or disaster aid is not counted against most people when they apply for a green card. Benefits used by family members, such as US-citizen children, do not count against the parent. Rules can change, so check with a lawyer or legal aid.
- SNAP: US citizens and many "qualified" immigrants can get it (for example refugees and asylees right away, many green-card holders after 5 years, and children under 18). A parent without status can apply for eligible children and only has to give information about the people who are applying.
- WIC (food for pregnant people, babies, and children under 5) has no immigration status requirement.
- Emergency Medicaid covers emergency care for people who would qualify except for their immigration status. Hospital emergency rooms must screen and stabilize anyone with an emergency, regardless of ability to pay or status (EMTALA).
- If a benefit is denied, reduced, or cut off, you have the right to a written notice and to ask for a "fair hearing." Deadlines are short (often 90 days for SNAP, and shorter to keep benefits running during the appeal). Ask for the hearing in writing and keep a copy.

4. School
- Every child has the right to a free public K-12 education regardless of immigration status (Plyler v. Doe). Schools may not ask about a child's or parent's immigration status to enroll.

5. Language access
- Courts, hospitals, and agencies that get federal money must give free interpreters and translated key documents (Title VI of the Civil Rights Act). Say: "I need an interpreter in [language]."

6. Housing
- In every state, a landlord must go through court to evict. Changing the locks, removing belongings, or shutting off utilities to force someone out is illegal or not allowed without a court order. Only a sheriff or marshal can carry out an eviction order.
- Do not ignore court papers. Go to the hearing. If you miss it, the landlord usually wins automatically.
- The Fair Housing Act forbids housing discrimination based on race, color, national origin, religion, sex (including sexual orientation and gender identity), familial status (having children), or disability. Complaints go to HUD within 1 year.
- People in federally subsidized housing (public housing, Section 8, many tax-credit buildings) have extra protections, including longer notice periods for non-payment in many federally backed properties.
- Landlords cannot ask about or threaten to report immigration status to force a tenant out in many states and under fair housing law; doing so may be illegal harassment or discrimination.

7. Work
- Workers have wage and safety rights regardless of immigration status.
- Federal minimum wage is $7.25 an hour; many states and cities are higher. Most hourly workers must be paid 1.5 times their pay rate for hours over 40 in a week.
- Unpaid wage complaints can be filed with the US Department of Labor (Wage and Hour Division) or the state labor agency. It's free, and the agencies don't ask about immigration status.
- It is illegal for an employer to punish a worker for complaining about pay or safety, including threatening to call immigration.
- Job discrimination (race, color, religion, sex, national origin, age 40+, disability, pregnancy) complaints go to the EEOC, usually within 180 days (300 days in many states).
- Workers can join together to ask for better conditions (National Labor Relations Act), with or without a union.
- Workers hurt on the job can usually get workers' compensation, in most states regardless of status.

8. Family safety
- Protective orders (restraining orders) are issued by state courts. In most states they are free to request. A judge can order an abuser to stay away, leave the home, and sometimes give temporary custody.
- Survivors who are immigrants may qualify for a U visa or a VAWA self-petition. Abusers often lie that police will deport the victim; calling 911 for help is the victim's right.

9. Money, debt, and consumers
- Debt collectors may not threaten arrest or jail, use abusive language, call at unreasonable hours (before 8 am or after 9 pm), or lie (Fair Debt Collection Practices Act). You can ask in writing for proof of the debt. Complaints go to the CFPB.
- Most wages cannot be garnished without a court judgment (taxes, child support, and federal student loans are exceptions).
- Small claims court lets people sue for small amounts of money without a lawyer. Limits differ by state.

10. Criminal cases
- Anyone charged with a crime that can lead to jail has the right to a free lawyer (public defender) if they cannot afford one.
- Courts must give a free interpreter in criminal cases.

11. Scams to warn about
- Government agencies never ask for payment with gift cards, crypto, or wire transfers, and USCIS does not call to demand money.
`.trim();
