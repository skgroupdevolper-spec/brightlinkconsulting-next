/* Visa cost calculators: step-by-step government fee estimates with WhatsApp, PDF and share. Built by scripts/fvc/build.py */
(function () {
'use strict';
const FVDATA={"fees":{"general":{"sheetDate":"11 Sep 2026","medicalStandard":285,"medicalStandardAmer":320,"medicalVip":720,"medicalVipAmer":750,"familyFile":203,"familyFileAmer":253,"familyFileGolden":285},"employee":{"employeeEntryInside":989,"employeeEntryInsideAmer":1089,"employeeEntryOutside":339,"employeeEntryOutsideAmer":437,"employeeChangeStatus":630,"employeeChangeStatusAmer":639,"employeeStamping":410,"employeeStampingAmer":510,"employeeEmiratesId":354,"employeeEmiratesIdAmer":385},"investor":{"investorEntryInside":1102,"investorEntryOutside":452,"investorChangeStatus":675,"investorStamping":410,"investorEmiratesId":385,"investorDeposit":3000,"investorPcc":220,"investorDldBlock":2020,"investorDldLicence":4041,"investorEstablishmentCard":575,"investorMainEntryPermit":1126,"investorMainStamping":550},"golden":{"goldenDldAdmin":5284,"goldenImmigration":2710,"goldenEmiratesId":1180},"retirement":{"retirementDldAdmin":3124,"retirementImmigration":2260,"retirementEmiratesId":675},"newborn":{"newbornBirthCertArabic":70,"newbornBirthCertEnglish":70,"newbornBirthCertDelivery":20,"newbornMofa":150,"newbornMofaDelivery":25,"newbornGoldenStamping":1500},"maid":{"maidTadbeerPackage":8500,"maidTadbeerPackageTop":9000,"maidDirectSponsorship":15000,"maidDirectSponsorshipTop":17000,"maidDeposit":2000,"maidInsuranceYear":320},"virtualWork":{"vwGdrfaEntryOutside":485,"vwGdrfaEntryInside":1035,"vwGdrfaChangeStatus":675,"vwGdrfaMedical":285,"vwGdrfaEmiratesId":275,"vwGdrfaResidence":510,"vwIcpEntry":353.91,"vwIcpChangeStatus":656.05,"vwIcpMedicalNormal":300,"vwIcpMedicalVip":750,"vwIcpEmiratesId":275,"vwIcpResidence":350},"employment":{"employmentOfferUnskilled":279,"employmentOfferGraduate":1061.58,"employmentOfferPostgrad":1111.94,"employmentOfferPhd":1162.3,"employmentLabourInsurance":189,"employmentLabourCat1":328,"employmentLabourCat2":1284,"employmentLabourCat3":3550.35,"employmentEntryInside":1125.65,"employmentEntryOutside":475.65,"employmentChangeStatus":675.65,"employmentEmiratesId":390,"employmentTawjeeh":152.28,"employmentIloeLow":140,"employmentIloeHigh":280,"employmentStamping":546.65,"employmentRenewalTyping":76.14,"employmentRenewalCat2Skilled":1286,"employmentRenewalCat2Unskilled":1360.85,"employmentRenewalCat3Skilled":3550,"employmentRenewalCat3Unskilled":3691,"employmentWorkPermit":126.28,"employmentPartTimePermit":126.28,"employmentSubmission":76.14,"employmentLabourWorkPermit":327,"employmentLabourPartTime":76.14,"employmentLabourCancel":76.14,"employmentCancelSubmission":76.14,"employmentCancelInside":225.65,"employmentCancelOutside":326},"iloe":{"iloeCatAMonthly":5,"iloeCatBMonthly":10,"iloeVatPercent":5,"iloeFineNoSubscription":400,"iloeFineArrears":200},"emiratesId":{"emiratesIdGraceDays":30,"emiratesIdLateFinePerDay":20,"emiratesIdLateFineCap":1000},"medical":{"medicalTestCentreLow":250,"medicalTestCentreHigh":500,"medicalTestDhaExtra":45},"dld":{"dldTransferPercent":4,"dldTrusteeFee":4000,"dldTrusteeFeeLow":2000,"dldTrusteeThreshold":500000,"dldVatPercent":5,"dldTitleDeed":250,"dldMortgagePercent":0.25,"dldMortgageAdmin":290,"dldMortgageRelease":1300,"dldGiftPercent":0.125,"dldGiftMinimum":2000},"revaluation":{"revaluationResidential":2100,"revaluationCommercial":4000,"revaluationLand":5000,"revaluationKnowledgeFee":20,"revaluationGiftRate":0.125,"revaluationValidityDays":90},"tasheel":{"tasheelFeeMin":76,"tasheelFeeMax":5000,"tasheelLateRenewalFine":500},"driving":{"drivingFileOpening":200,"drivingHandbook":50,"drivingLicenceIssue":600,"drivingInnovationFee":20,"drivingLateRenewalFine":10},"difcwills":{"difcWillsAmendment":550},"residency":{"residencySheetDate":"15 Oct 2026"},"resFamilyGolden":{"fgSponsorFile":353.91,"fgEntryPermit":353.91,"fgChangeStatus":656.05,"fgMedicalNormal":300,"fgMedicalVip":750,"fgEmiratesId":1107.85,"fgIssueResidence":1260.34},"resNewbornGolden":{"nbgBirthAttestation":150,"nbgEmiratesId":1107.85,"nbgIssueResidence":1260.34},"resFamilyEmployment":{"feSponsorFile":353.91,"feEntryPermit":353.91,"feChangeStatus":656.05,"feMedicalNormal":300,"feMedicalVip":750,"feEmiratesId":355,"feIssueResidence":460.34},"resNewbornEmployment":{"nbeBirthAttestation":150,"nbeEmiratesId":355,"nbeIssueResidence":460.34},"resFamilyFreezone":{"ffzSponsorFile":353.91,"ffzEntryPermit":353.91,"ffzChangeStatus":656.05,"ffzMedicalNormal":300,"ffzMedicalVip":750,"ffzEmiratesId":355,"ffzIssueResidence":460.34,"ffzDependentDeposit":3000},"resNewbornFreezone":{"nbfzBirthAttestation":150,"nbfzEmiratesId":355,"nbfzIssueResidence":460.34,"nbfzDependentDeposit":3000},"resRakProperty":{"rakpgEntryPermit":353.91,"rakpgChangeStatus":656.05,"rakpgMedicalNormal":300,"rakpgMedicalVip":750,"rakpgEmiratesId":1107.85,"rakpgIssueResidence":1260.34},"resAbuDhabiProperty":{"adpgEntryPermit":353.91,"adpgChangeStatus":656.05,"adpgMedicalNormal":300,"adpgMedicalVip":750,"adpgEmiratesId":1107.85,"adpgIssueResidence":1260.34,"adpgPropertyValuation":1050}},"ct":{"currency":"AED {amount}","fromSuffix":{"perAdult":"per adult","perWorker":"per worker","perEmployee":"per employee","perMonthVat":"a month + VAT"},"mostCommon":"Most common","people":{"family":{"adults":"18 or over, medical test needed","children":"Under 18, no medical test"},"golden":{"adults":"Spouse or parents, medical test needed","children":"Unmarried, any age, no medical test"},"dependants":{"adults":"Spouse or parents, medical test needed","children":"Under 18, no medical test"},"virtualwork":{"adults":"Applicant","children":"Not used"}},"who":{"adult":"{n} adult","adults":"{n} adults","child":"{n} child","children":"{n} children","joiner":", "},"summary":{"sponsor":"Sponsor: {label}","route":"Route: {label}","visa":"Visa: {label}","medical":"Medical: {label}","medicalVip":"VIP","medicalStandard":"standard","withFamily":"With family: {who}","alone":"Applying alone","joining":"Joining a holder: {who}","inside":"Inside the UAE","outside":"Outside the UAE","renewal":"Renewal","newVisa":"New visa","birthCertificate":"Birth certificate: {label}","birthCertificateBoth":"Arabic and English","birthCertificateArabic":"Arabic only","newCompany":"New company, establishment card needed","companyCard":"Company card already issued"},"groups":{"familyFile":"Family file","adult":"Adult (per person)","childUnder18":"Child under 18 (per person)","adultFamily":"Adult family member (per person)","child":"Child (per person)","mainApplicant":"You (main applicant)","propertyOwner":"You (property owner)","birthCertificate":"Birth certificate","mofa":"MOFA attestation","residency":"Residency issuance"},"lines":{"medicalStandard":"Medical test, standard","medicalVip":"Medical test, VIP","emiratesId2":"Emirates ID, 2 years","emiratesId5":"Emirates ID, 5 years","emiratesId10":"Emirates ID, 10 years","visaStamping":"Visa stamping","visaStampingFamily":"Visa stamping (family)","visaStampingGolden":"Visa stamping (Golden Visa)","entryPermit":"Entry permit","entryInside":"Entry permit (inside the UAE)","entryOutside":"Entry permit (outside the UAE)","changeOfStatus":"Change of status","immigrationVisa":"Immigration and visa","immigrationVisa10":"Immigration and visa, 10 years","immigrationFees":"Immigration fees","immigrationFees5":"Immigration fees, 5 years","familyFile":"Family file opening","familyFileGolden":"Family file opening (Golden Visa)","dldHold":"DLD hold and admin fees","pcc":"Police clearance certificate","dldBlock":"DLD block and recommendation","dldLicence":"DLD trade licence","establishmentCard":"Establishment card","birthCertArabic":"Birth certificate, Arabic (required)","birthCertEnglish":"Birth certificate, English","birthCertDelivery":"Birth certificate delivery","mofa":"MOFA attestation","mofaDelivery":"MOFA delivery"},"sponsorLabels":{"employee":"2-year employment visa","investor":"2-year investor or partner visa","golden":"10-year Golden Visa","retirement":"5-year retirement visa"},"titles":{"newborn":"Newborn visa","familyEmployee":"Family members of an employment visa holder","family":"Family members","golden":"Golden Visa · {route}","goldenFallback":"Golden Visa","investorFallback":"Investor visa","propertyFallback":"Property visa","propertyFamily":"Family of a {visa} holder","iloe":"ILOE premium, {label}"},"optionNotes":{"dldSale":"{amount} in fees","dldGift":"{amount} gift fee","dldMortgage":"{amount} to register"},"messages":{"dld":{"intro":"Hello Brightlink, I used the DLD fee calculator on your website.","empty":"Hello Brightlink, I would like help with a Dubai property transaction.","consult":"Hello Brightlink, I would like a free consultation about a DLD trustee transaction."},"driving":{"intro":"Hello Brightlink, I used the driving licence fee calculator on your website.","empty":"Hello Brightlink, I would like help with a UAE driving licence.","consult":"Hello Brightlink, I would like free advice about my driving licence."},"emiratesid":{"intro":"Hello Brightlink, I used the Emirates ID calculator on your website.","empty":"Hello Brightlink, I would like a quote for an Emirates ID.","consult":"Hello Brightlink, I would like a free consultation about my Emirates ID."},"employment":{"intro":"Hello Brightlink, I used the employee visa calculator on your website.","empty":"Hello Brightlink, I would like a quote for an employee visa.","consult":"Hello Brightlink, I would like a free consultation about PRO services for my company."},"family":{"intro":"Hello Brightlink, I used the family visa calculator on your website (Dubai).","empty":"Hello Brightlink, I would like a family visa quote.","consult":"Hello Brightlink, I would like a free consultation about a family visa."},"golden":{"intro":"Hello Brightlink, I used the Golden Visa calculator on your website (Dubai).","empty":"Hello Brightlink, I would like a Golden Visa quote.","consult":"Hello Brightlink, I would like a free consultation about the Golden Visa."},"iloe":{"intro":"Hello Brightlink, I used the ILOE premium calculator on your website.","empty":"Hello Brightlink, I would like help with ILOE insurance.","consult":"Hello Brightlink, I would like a free ILOE check."},"investor":{"intro":"Hello Brightlink, I used the investor visa calculator on your website.","empty":"Hello Brightlink, I would like an investor visa quote.","consult":"Hello Brightlink, I would like a free consultation about an investor or partner visa."},"maid":{"intro":"Hello Brightlink, I used the maid visa calculator on your website.","empty":"Hello Brightlink, I would like a maid visa quote.","consult":"Hello Brightlink, I would like a free consultation about sponsoring a domestic worker."},"medical":{"intro":"Hello Brightlink, I used the medical test calculator on your website.","empty":"Hello Brightlink, I would like to book a visa medical test.","consult":"Hello Brightlink, I would like a free consultation about my visa medical test."},"newborn":{"intro":"Hello Brightlink, I used the newborn visa calculator on your website (Dubai).","empty":"Hello Brightlink, I would like a newborn visa quote.","consult":"Hello Brightlink, I would like a free consultation about my newborn’s visa."},"property":{"intro":"Hello Brightlink, I used the property visa calculator on your website.","empty":"Hello Brightlink, I would like a property visa quote.","consult":"Hello Brightlink, I would like a free consultation about a property visa."},"revaluation":{"intro":"Hello Brightlink, I used the property valuation calculator on your website.","empty":"Hello Brightlink, I would like a quote for a DLD property valuation.","consult":"Hello Brightlink, I would like free advice about a DLD property valuation."},"tasheel":{"intro":"Hello Brightlink, I used the MOHRE fee calculator on your Tasheel services page.","empty":"Hello Brightlink, I would like a quote for a Tasheel (MOHRE) transaction.","consult":"Hello Brightlink, I would like a free consultation about MOHRE transactions for my company."},"tawjeeh":{"intro":"Hello Brightlink, I used the Tawjeeh fee calculator on your website.","empty":"Hello Brightlink, I would like to book a Tawjeeh session.","consult":"Hello Brightlink, I would like free advice about Tawjeeh for my staff."},"virtualwork":{"intro":"Hello Brightlink, I used the virtual work visa calculator on your website.","empty":"Hello Brightlink, I would like a virtual work visa quote.","consult":"Hello Brightlink, I would like a free consultation about the virtual work visa."}}},"text":{"abu-dhabi-golden-visa.json":{"calculator":{"title":"Abu Dhabi Golden Visa Fees","badge":"Live Government Fees","footer":"Free · No sign-up · Estimated government fees for an Abu Dhabi Golden Visa","consultText":"Not sure your property qualifies?","consultLink":"Get a free check","consultMessage":"Hello Brightlink, I would like a free eligibility check for an Abu Dhabi property Golden Visa.","routeTitle":"Who is applying?","routeHelp":"The property investor, or a family member joining a Golden Visa holder.","routes":[{"id":"principal","label":"Property investor","note":"Main applicant, property in Abu Dhabi"},{"id":"family","label":"Family member","note":"Joining a Golden Visa holder"}]}},"dld-trustee-services.json":{"calculator":{"title":"DLD Transfer Fee Calculator","badge":"Live Government Fees","footer":"Dubai Land Department and trustee office fees only. Developer NOC charges and our service fee are not included.","consultText":"Unusual case, company owner or POA?","consultLink":"Ask us for free","resultLabel":"Your estimate","totalLabel":"Total DLD and trustee fees","whatsappButton":"Get service fee on WhatsApp","notIncludedTitle":"Not included in this estimate","peopleTitle":"","peopleHelp":"","notIncluded":["Developer NOC fee, set by the developer","Knowledge and innovation charges (small amounts added by DLD)","Bank charges, valuation and broker commission","Our service fee and VAT"],"questions":{"type":{"title":"What kind of transaction is it?","help":"Each type is charged differently at the trustee office.","options":[{"id":"sale","label":"Sale transfer","note":"Resale between buyer and seller"},{"id":"gift","label":"Gift to close family","note":"Spouse, parents or children"},{"id":"mortgage","label":"Mortgage registration","note":"Registering a new home loan"},{"id":"release","label":"Mortgage release","note":"Loan paid off, bank clearance issued"}]},"price":{"title":"Roughly what is the property worth?","help":"Pick the nearest value. The percentage fees are worked out from it.","options":[{"id":"400000","label":"AED 400,000","note":"Below AED 500,000"},{"id":"750000","label":"AED 750,000","note":""},{"id":"1000000","label":"AED 1,000,000","note":""},{"id":"1500000","label":"AED 1,500,000","note":""},{"id":"2000000","label":"AED 2,000,000","note":""},{"id":"3000000","label":"AED 3,000,000","note":""},{"id":"5000000","label":"AED 5,000,000","note":""}]},"finance":{"title":"Is the buyer using a mortgage?","help":"A new loan is registered at the same appointment and has its own fee.","options":[{"id":"cash","label":"No, cash purchase","note":""},{"id":"loan","label":"Yes, with a mortgage","note":"Loan registration added"}]},"loan":{"title":"Roughly how much is the loan?","help":"Pick the nearest amount. Registration is a percentage of the loan.","options":[{"id":"300000","label":"AED 300,000","note":""},{"id":"500000","label":"AED 500,000","note":""},{"id":"750000","label":"AED 750,000","note":""},{"id":"1000000","label":"AED 1,000,000","note":""},{"id":"1500000","label":"AED 1,500,000","note":""},{"id":"2000000","label":"AED 2,000,000","note":""},{"id":"3000000","label":"AED 3,000,000","note":""}]}},"resultTitles":{"sale":"Sale transfer","gift":"Gift transfer to close family","mortgage":"Mortgage registration","release":"Mortgage release"},"groups":{"transfer":"Dubai Land Department and trustee","mortgage":"Mortgage registration"},"lines":{"transfer":"DLD transfer fee ({percent}%)","trustee":"Trustee office fee","vat":"VAT on trustee fee ({percent}%)","titleDeed":"Title deed issuance","gift":"Gift transfer fee ({percent}%, minimum applies)","mortgage":"Mortgage registration ({percent}% of loan)","mortgageAdmin":"Mortgage admin fees (about)","release":"Mortgage release (about)"},"summary":{"price":"Property value: {value}","loan":"Loan: {value}","cash":"Cash purchase"},"notes":{"sale":"The 4% transfer fee is usually split or negotiated between buyer and seller. Below AED 500,000 the trustee fee drops to the lower rate.","gift":"The reduced rate is for a spouse, parents and children, and applies once per property. Brothers, sisters and other relatives pay the full transfer fee. Trustee office and title deed charges may be added on the day.","mortgage":"The admin amount is approximate and can vary slightly by bank and trustee office.","release":"The release fee is approximate. Trustee office charges are added on top once the bank has issued its clearance.","general":"Amounts follow the DLD and trustee fees on our current fee sheet. We confirm the final figures from your actual price and loan."}}},"document-clearing-pro.json":{"calculator":{"footer":"Visa, permit and cancellation fees for staff. Attestation and translation are quoted per document."}},"driving-licence.json":{"calculator":{"title":"Driving Licence Fee Calculator","badge":"Live Government Fees","footer":"Free · No sign-up · RTA fees from our fee sheet","consultText":"Not sure which route applies to you?","consultLink":"Ask us for free","resultLabel":"Your estimate","totalLabel":"Total government fees","whatsappButton":"Send this to us on WhatsApp","notIncludedTitle":"Not included in this estimate","notIncluded":["Our service charge, quoted in writing first","The eye test, paid to the optician","Legal translation of a licence not in English or Arabic","Driving school lessons and test fees, set by the school","Any unpaid traffic fines on your file"],"peopleTitle":"","peopleHelp":"","groupTitle":"RTA licence fees","lines":{"file":"Opening a traffic file","handbook":"Driver handbook","licence":"Licence issue","innovation":"Knowledge and innovation fee"},"resultTitle":{"convert":"Swapping a foreign licence","new":"First UAE licence"},"summary":{"route":"Route: {label}","language":"Licence language: {label}","vehicle":"Vehicle: {label}","age":"Age: {label}"},"questions":{"route":{"title":"What do you need?","help":"Swapping is for licences from the countries on the RTA exchange list. Everyone else goes through lessons and tests.","options":[{"id":"convert","label":"Swap my foreign licence","note":"Country on the RTA exchange list"},{"id":"new","label":"Get my first UAE licence","note":"Lessons and tests at a school"}]},"language":{"title":"What language is your licence in?","help":"The RTA reads licences in English or Arabic. Any other language needs a legal translation first.","options":[{"id":"en","label":"English or Arabic","note":"No translation needed"},{"id":"other","label":"Another language","note":"Legal translation needed"}]},"vehicle":{"title":"What will you drive?","help":"Each class has its own minimum age.","options":[{"id":"car","label":"Light car","note":"From 18"},{"id":"bike","label":"Motorcycle","note":"From 17"},{"id":"heavy","label":"Truck or tractor","note":"From 20"},{"id":"bus","label":"Bus","note":"From 21"}]},"age":{"title":"How old are you?","help":"Age decides how long a swapped licence lasts and which classes you can learn.","options":[{"id":"under21","label":"Under 21"},{"id":"over21","label":"21 or older"}]}},"notes":{"general":"These are the RTA amounts on our fee sheet. We confirm the current figure before you pay anything.","translation":"Your licence needs a legal translation into English or Arabic before the RTA will accept it. We can arrange this.","under21":"Drivers under 21 get a licence for one year at first.","over21":"Drivers aged 21 and over get a licence for two years at first.","school":"Lessons, the theory test and the road test are paid to the driving school on top of these amounts. Your first licence lasts two years.","age":"Check the minimum age for this class before you open the file."}}},"emirates-id.json":{"calculator":{"footer":"Government fees for the card itself, plus any late renewal fine. Our own fee is quoted on WhatsApp.","title":"Emirates ID Fee Calculator","badge":"Live Government Fees","consultText":"Lost or damaged card, or not sure what applies?","consultLink":"Ask us for free","resultLabel":"Your estimate","totalLabel":"Total government fees","whatsappButton":"Get service fee on WhatsApp","notIncludedTitle":"Not included in this estimate","peopleTitle":"How many cards?","peopleHelp":"The card fee is the same at any age. Add everyone in the family who needs a card.","peopleAdults":"Aged 15 or over","peopleChildren":"Under 15","notIncluded":["Our service fee and VAT","Replacement of a lost or damaged card","Urgent (Fawri) processing","Typing centre charges, delivery and translation","The residence visa, medical test and insurance"],"questions":{"holder":{"title":"Which residence is the card for?","help":"The card fee follows the length of the visa it is linked to.","options":[{"id":"residence","label":"Employee, family or domestic worker","note":"2-year residence visa"},{"id":"investor","label":"Investor or partner","note":"2-year residence visa"},{"id":"retirement","label":"Retirement visa","note":"5-year residence"},{"id":"golden","label":"Golden Visa","note":"10-year residence"}]},"service":{"title":"New card or renewal?","help":"A renewal costs the same as a first card for the same visa length.","options":[{"id":"new","label":"First card","note":"After the visa is stamped"},{"id":"renew","label":"Renewal","note":"Renewed with the residence"}]},"late":{"title":"Has the card already expired?","help":"There is a 30-day grace period. After it, ICP charges AED 20 a day, capped at AED 1,000 per card.","options":[{"id":"ok","label":"Not expired, or within 30 days","note":"No fine"},{"id":"d45","label":"31 to 45 days late","note":"Fine of up to AED 300"},{"id":"d60","label":"46 to 60 days late","note":"Fine of up to AED 600"},{"id":"d80","label":"More than 60 days late","note":"Fine of up to AED 1,000 (the cap)"}]}},"resultTitles":{"residence":"Emirates ID, 2-year residence","investor":"Emirates ID, investor or partner","retirement":"Emirates ID, retirement visa","golden":"Emirates ID, Golden Visa"},"groupTitle":"ICP (per card)","lines":{"card2":"Emirates ID, 2 years","card5":"Emirates ID, 5 years","card10":"Emirates ID, 10 years","fine":"Late renewal fine, up to"},"summary":{"new":"First card","renew":"Renewal","cards":"{n} card(s)","late":"Expired: {label}"},"notes":{"general":"Amounts are the ICP card fees from our current fee sheet. The fine is the most you would pay for the band you chose; we confirm the exact figure from your card's expiry date.","amer":"The Amer centre comparison only applies to 2-year residence cards."}}},"employment-visa.json":{"calculator":{"title":"Employee Visa Calculator","badge":"Live Government Fees","footer":"Free · No sign-up · Every government fee itemised","consultText":"Not sure which file you need?","consultLink":"Get a free consultation","resultLabel":"Your estimate","totalLabel":"Total government fees","whatsappButton":"Get service fee on WhatsApp","notIncludedTitle":"Not included in this estimate","peopleTitle":"","peopleHelp":"","notIncluded":["Our service fee and VAT","Refundable deposits or a bank guarantee","Health insurance for the employee","Degree attestation for skilled job titles"],"questions":{"service":{"title":"What does your company need?","help":"Pick a service. A few quick questions follow, then each government fee line by line.","options":[{"id":"newVisa","label":"New employee visa","note":"Offer letter through to stamping"},{"id":"renewal","label":"Visa renewal","note":"No entry permit or status change"},{"id":"permit","label":"Work permit, visa holder","note":"Family or Golden Visa resident"},{"id":"parttime","label":"Part-time or intern permit","note":"One permit per person"},{"id":"cancel","label":"Visa cancellation","note":"Inside or outside the UAE"}]},"education":{"title":"What is the employee’s education?","help":"The offer letter fee follows the qualification on the file.","options":[{"id":"unskilled","label":"No degree","note":"Unskilled job title"},{"id":"ug","label":"Bachelor’s or diploma","note":"Skilled"},{"id":"pg","label":"Master’s degree","note":"Skilled"},{"id":"phd","label":"Doctorate (PhD)","note":"Skilled"}]},"category":{"title":"Which MOHRE category is your company?","help":"It sets the labour fee. You will find it on your MOHRE establishment file.","options":[{"id":"cat1","label":"Category 1","note":"Lowest labour fee"},{"id":"cat2","label":"Category 2","note":"Most small companies"},{"id":"cat3","label":"Category 3","note":"Highest labour fee"}]},"loc":{"title":"Where is the employee now?","help":"Inside the UAE uses the inside entry permit and adds a change of status.","options":[{"id":"inside","label":"Inside the UAE","note":"Entry permit plus status change"},{"id":"outside","label":"Outside the UAE","note":"Entry permit only"}]},"renewCat":{"title":"Which renewal tier applies?","help":"The renewal price list covers Category 2 and Category 3. For a Category 1 company, ask us for the figure.","options":[{"id":"cat2","label":"Category 2","note":"Standard tier"},{"id":"cat3","label":"Category 3","note":"Highest tier"}]},"skill":{"title":"Is the employee skilled or unskilled?","help":"Skilled means a degree-level job title on the labour contract.","options":[{"id":"skilled","label":"Skilled","note":"Degree-level job title"},{"id":"unskilled","label":"Unskilled","note":"No degree needed"}]},"medical":{"title":"Which medical test?","help":"VIP gives you the result sooner.","options":[{"id":"standard","label":"Standard","note":"Normal processing"},{"id":"vip","label":"VIP","note":"Faster result"}]},"salary":{"title":"What is the monthly salary?","help":"It decides the ILOE insurance premium.","options":[{"id":"low","label":"AED 15,000 or less","note":"Lower ILOE premium"},{"id":"high","label":"Over AED 15,000","note":"Higher ILOE premium"}]},"holder":{"title":"Which visa does the person hold?","help":"The permit and its fees are the same for both.","options":[{"id":"family","label":"Family visa","note":"Sponsored by a spouse or parent"},{"id":"golden","label":"Golden Visa","note":"10-year residence"}]},"where":{"title":"Where is the person now?","help":"Immigration cancels the visa differently once someone has left.","options":[{"id":"inside","label":"Still in the UAE","note":"Inside cancellation"},{"id":"outside","label":"Already left","note":"Outside cancellation"}]}},"resultTitles":{"newVisa":"New employee visa","renewal":"Employee visa renewal","permit":"Work permit for a visa holder","parttime":"Part-time or intern permit","cancel":"Visa cancellation"},"groups":{"labour":"Labour (MOHRE)","immigration":"Immigration and residence","health":"Medical, ID and insurance"},"lines":{"offer":"Offer letter","labourInsurance":"Labour insurance","labourFee":"MOHRE labour fee","entryInside":"Entry permit, inside the UAE","entryOutside":"Entry permit, from abroad","changeStatus":"Change of status","medicalStandard":"Medical test, standard","medicalVip":"Medical test, VIP","emiratesId":"Emirates ID","tawjeeh":"Tawjeeh and submission","iloe":"ILOE insurance","stamping":"Residence visa stamping","renewalTyping":"Renewal typing","renewalPayment":"MOHRE renewal submission","workPermit":"MOHRE work permit","partTimePermit":"Part-time work permit","submission":"Submission","labourCancel":"Labour cancellation","cancelSubmission":"Labour submission","cancelInside":"Immigration cancellation, inside the UAE","cancelOutside":"Immigration cancellation, from abroad"},"summary":{"education":"Education","category":"Company","medical":"Medical","salary":"Salary","skill":"Employee","holder":"Holds","inside":"Employee inside the UAE","outside":"Employee outside the UAE","whereInside":"Person still in the UAE","whereOutside":"Person has left the UAE"},"notes":{"newVisa":"The entry permit gives the employee 60 days to arrive, or to change status if already here. The medical, Emirates ID and stamping then need finishing within 60 days.","renewal":"Begin the renewal ahead of the contract date; working on a lapsed permit is not allowed.","permit":"The person keeps their own residence visa. No entry permit, medical test or stamping is needed.","parttime":"Interns and staff who also study or work elsewhere each need their own part-time permit.","cancel":"Labour is cancelled first, then immigration. Agree the final settlement and passport handover before we file.","general":"Amounts are the Tasheel and Amer counter prices from the government fee sheet, with official receipts."}}},"family-visa.json":{"calculator":{"title":"Family Visa Calculator","badge":"Live Government Fees","footer":"Free · No sign-up · Estimated government fees, line by line","consultText":"Not sure which option fits?","consultLink":"Get a free consultation","consultMessage":"Hello Brightlink, I would like a free consultation about a family visa.","routeTitle":"Your own visa (the sponsor)","routeHelp":"Your family’s fees depend on who sponsors your own visa.","routes":[{"id":"employment","label":"Employment visa","note":"Sponsored by your employer, 2 years"},{"id":"freezone","label":"Partner or investor visa","note":"Business owner or investor, 2 years"}]},"dubaiCalculator":{"title":"Family Visa Calculator","badge":"Live Government Fees","questions":{"relative":{"title":"Who are you sponsoring?","help":"Choose the family member you are applying for.","options":[{"id":"spouse","label":"My spouse","note":"Husband or wife"},{"id":"child","label":"My child","note":"Son or daughter"},{"id":"parents","label":"My parents","note":"Mother and father"},{"id":"newborn","label":"My newborn","note":"Born in the UAE"}]},"sponsor":{"title":"Your own visa (the sponsor)","help":"Your family’s fees depend on the visa you hold.","options":[{"id":"employee","label":"2-year employment visa","note":"Sponsored by your employer"},{"id":"investor","label":"2-year investor or partner visa","note":"Business owner or property investor"},{"id":"golden","label":"10-year Golden Visa","note":"You hold a Golden Visa"},{"id":"retirement","label":"5-year retirement visa","note":"Property-based retirement visa"}]},"newbornSponsor":{"title":"The sponsoring parent’s visa","help":"Emirates ID and stamping fees depend on it.","options":[{"id":"employee","label":"2-year employment visa","note":"Standard employment visa"},{"id":"investor","label":"2-year partner or investor visa","note":"Partner, investor or property owner"},{"id":"golden","label":"10-year Golden Visa","note":"Golden Visa holder"}]},"app":{"title":"New visa or renewal?","help":"A renewal skips the entry permit, because the family member already has a residence file.","options":[{"id":"new","label":"New visa","note":"Their first residence visa"},{"id":"renew","label":"Renewal","note":"Renewing an existing residence visa"}]},"loc":{"title":"Where is your family member now?","help":"Being inside the UAE adds a change-of-status step. Being outside uses the entry permit for arrivals.","options":[{"id":"inside","label":"Inside the UAE","note":"Currently in the country"},{"id":"outside","label":"Outside the UAE","note":"Currently abroad"}]},"hasFile":{"title":"Do you already have a family file?","help":"A family file is opened only once. If you have sponsored family before, you already have one.","options":[{"id":"no","label":"No, open one","note":"A one-time opening fee applies"},{"id":"yes","label":"Yes, I have one","note":"No opening fee"}]},"medical":{"title":"Medical fitness test","help":"Required for every applicant aged 18 and over.","options":[{"id":"normal","label":"Standard","note":"Report within 24 hours"},{"id":"vip","label":"VIP","note":"Report within 30 minutes"}]},"nbEnglish":{"title":"Birth certificate language","help":"The Arabic certificate is required; the English one is optional.","options":[{"id":"no","label":"Arabic only","note":"The required Arabic certificate"},{"id":"yes","label":"Arabic and English","note":"Adds the English certificate fee"}]}},"peopleTitle":"How many family members?","peopleHelp":"Adults are aged 18 or over and take the medical test. Children under 18 do not.","resultLabel":"Your estimate","totalLabel":"Total government fees","whatsappButton":"Get service fee on WhatsApp","notes":{"general":"Government fees only. Our service fee, VAT, health insurance and any deposit are quoted separately.","investor":"Investor and partner sponsors also pay a refundable immigration deposit of AED {deposit} per family member.","parents":"Some emirates ask for a refundable deposit for each parent.","newborn":"The baby’s passport is not included. Fees and requirements depend on your nationality and consulate.","inside":"Inside the UAE, the change of status fee is added, so your family member does not need to leave the country.","familyFile":"The family file is opened only once. Family members you add later skip this fee.","medical":"Only applicants aged 18 and over take the medical test. Children do not.","renewal":"A renewal needs no entry permit, because your family member already has a residence file."},"footer":"Free · No sign-up · Every government fee itemised","consultText":"Not sure which option fits?","consultLink":"Get a free consultation","notIncludedTitle":"Not included in this estimate","notIncluded":["Health insurance","Our service fee and VAT","Attestation of certificates issued abroad","Refundable deposits, where they apply"],"newbornNotIncluded":["The baby’s passport, which depends on nationality","Our service fee and VAT"]}},"golden-visa.json":{"calculator":{"title":"Golden Visa Calculator","badge":"Live Government Fees","footer":"Free · No sign-up · Estimated government fees, line by line","consultText":"Not sure which route fits?","consultLink":"Get a free consultation","consultMessage":"Hello Brightlink, I would like a free consultation about the Golden Visa.","routeTitle":"Which Golden Visa is this for?","routeHelp":"Choose the route your Golden Visa is based on. Talent and other routes are priced on WhatsApp.","routes":[{"id":"family","label":"Family of a Golden Visa holder","note":"Spouse, children or parents"},{"id":"property","label":"Dubai property owner","note":"Property in Dubai worth AED 2M or more"},{"id":"rak","label":"RAK property investor","note":"Property in Ras Al Khaimah"},{"id":"abudhabi","label":"Abu Dhabi property investor","note":"Property in Abu Dhabi"},{"id":"company","label":"Company owner","note":"AED 2M capital or share, Dubai fees"},{"id":"salary","label":"Manager or specialist","note":"AED 30,000+ basic salary, Dubai fees"},{"id":"deposit","label":"Fixed deposit","note":"AED 2M in a UAE bank, Dubai fees"}]},"dubaiCalculator":{"title":"Golden Visa Calculator","badge":"Live Government Fees","footer":"Free · No sign-up · Every government fee itemised","consultText":"Not sure which route fits?","consultLink":"Get a free consultation","resultLabel":"Your estimate","totalLabel":"Total government fees","whatsappButton":"Get service fee on WhatsApp","notIncludedTitle":"Not included in this estimate","notIncluded":["Health insurance","Our service fee and VAT","Attestation and translation of certificates or degrees","Property valuation or auditor letters, where needed"],"peopleTitle":"Who is joining you?","peopleHelp":"Count your spouse, children and parents. Children have no age limit if they are unmarried.","familyPeopleTitle":"Who are you adding?","familyPeopleHelp":"Count the family members joining the Golden Visa holder.","questions":{"route":{"title":"What do you qualify with?","help":"Choose the route your Golden Visa is based on.","options":[{"id":"property","label":"Property owner","note":"Property worth AED 2M or more"},{"id":"company","label":"Company owner","note":"AED 2M capital or share"},{"id":"salary","label":"Manager or specialist","note":"AED 30,000+ basic salary"},{"id":"deposit","label":"Fixed deposit","note":"AED 2M in a UAE bank"},{"id":"family","label":"Family of a holder","note":"Join an existing Golden Visa"}]},"family":{"title":"Is your family joining you?","help":"Your spouse, children and parents can get the same 10-year visa on your file.","options":[{"id":"no","label":"Just me","note":"Main applicant only"},{"id":"yes","label":"Add my family","note":"Spouse, children or parents"}]},"hasFile":{"title":"Does the holder already have a family file?","help":"A family file is opened only once. If family was added before, it already exists.","options":[{"id":"no","label":"No, open one","note":"A one-time opening fee applies"},{"id":"yes","label":"Yes, there is one","note":"No opening fee"}]},"medical":{"title":"Medical fitness test","help":"Required for every applicant aged 18 and over. Children are exempt.","options":[{"id":"normal","label":"Standard","note":"Report within 24 hours"},{"id":"vip","label":"VIP","note":"Same-day report"}]}},"notes":{"general":"Government fees only. Our service fee, VAT, health insurance and any valuation or attestation are quoted separately.","property":"DLD places a hold on the property for the length of the visa. The hold is lifted if you sell.","familyFile":"The family file is opened only once. Family members added later skip this fee.","children":"Unmarried children can be sponsored at any age, and they do not need a medical test.","medical":"Only applicants aged 18 and over take the medical test."}}},"home.json":{"calculator":{"eyebrow":"Family visa cost calculator","headingBefore":"See Your Family Visa Cost ","headingHighlight":"Update Live","text":"Pick the sponsor’s visa and the emirate, then add each family member. The estimated government fees add up line by line, so there is nothing to guess.","points":["Spouse, children, parents or a newborn","Each government fee shown, from entry permit to Emirates ID","Send the breakdown to us on WhatsApp for a fixed quote"],"note":"Amounts are estimated government fees from our current rate sheet. Insurance and our service fee are quoted separately on WhatsApp.","guideLink":"Read the full family visa guide","guideHref":"/services/family-visa"}},"iloe-insurance.json":{"calculator":{"title":"ILOE Premium Calculator","badge":"Live Government Fees","footer":"Free · No sign-up · Premium, VAT and fines itemised","consultText":"Not sure which category you are in?","consultLink":"Ask us for free","resultLabel":"Your estimate","totalLabel":"Total government amount","whatsappButton":"Get help on WhatsApp","notIncludedTitle":"Not included in this estimate","notIncluded":["Our service fee and its VAT","Any charge made by the payment channel you use","Amounts already taken from your salary or end-of-service pay"],"peopleTitle":"","peopleHelp":"","questions":{"cat":{"title":"What is your basic salary?","help":"Use the basic salary on your MOHRE contract, not your total package with allowances.","options":[{"id":"a","label":"Category A","note":"Basic pay up to AED 16,000"},{"id":"b","label":"Category B","note":"Basic pay over AED 16,000"}]},"period":{"title":"How do you want to pay?","help":"The premium per month is the same on every plan. The plan only changes how often you pay.","options":[{"id":"1","label":"Monthly","note":"One payment each month"},{"id":"3","label":"Quarterly","note":"One payment every three months"},{"id":"6","label":"Half-yearly","note":"One payment every six months"},{"id":"12","label":"Yearly","note":"One payment a year, the easiest to keep up"}]},"years":{"title":"How many years of cover?","help":"Pick the period you want to work out the premium for.","options":[{"id":"1","label":"1 year","note":"12 months of premiums"},{"id":"2","label":"2 years","note":"24 months of premiums"},{"id":"3","label":"3 years","note":"36 months of premiums"}]},"fine":{"title":"Do you owe a fine?","help":"Add any fine you already know about. If you are not sure, we can check it for you by Emirates ID.","options":[{"id":"none","label":"No fine","note":"Subscribed on time and paid up"},{"id":"late","label":"Did not subscribe in time","note":"Non-subscription fine"},{"id":"arrears","label":"Premiums unpaid over 3 months","note":"Arrears fine"},{"id":"both","label":"Both fines","note":"Late subscription and unpaid premiums"}]}},"lines":{"premium":"ILOE premium, Category {cat} ({months} months × {monthly})","vat":"VAT on the premium ({rate}%)","late":"Fine for not subscribing in time","arrears":"Fine for premiums unpaid over three months"},"groups":{"premium":"Premium","fines":"Fines"},"summary":{"cat":"Category {cat}","period":"Paying {period}","years":"Cover: {years}","instalment":"Each payment: {amount} including VAT"},"notes":{"a":"Category A pays out up to AED 10,000 a month if you claim.","b":"Category B pays out up to AED 20,000 a month if you claim.","fines":"An unpaid fine may be recovered from your wages or final settlement, and it can hold up a new work permit or a residency renewal.","general":"Premiums and fines are set by the ILOE scheme. Amounts can change, so we confirm the figure before anything is paid."}}},"investor-partner-visa.json":{"calculator":{"footer":"Government fees for a Dubai mainland company. Free zone fees are quoted on request."}},"investor-visa.json":{"calculator":{"title":"Investor Visa Calculator","badge":"Live Government Fees","footer":"Free · No sign-up · Every government fee itemised","consultText":"Free zone company?","consultLink":"Get a free consultation","resultLabel":"Your estimate","totalLabel":"Total government fees","whatsappButton":"Get service fee on WhatsApp","notIncludedTitle":"Not included in this estimate","notIncluded":["Health insurance","Our service fee and VAT","Refundable immigration deposit for family members","Attestation of marriage or birth certificates"],"peopleTitle":"Who is joining you?","peopleHelp":"Count your spouse, children and parents.","dependentPeopleTitle":"Who are you adding?","dependentPeopleHelp":"Count the family members joining the partner or investor.","questions":{"visa":{"title":"Who is the visa for?","help":"Fees are for a Dubai mainland company. Free zones set their own visa fees.","options":[{"id":"partner","label":"Me, as a partner","note":"Shareholder in a mainland company, 2 years"},{"id":"family","label":"Family of a partner","note":"Spouse, children or parents of a holder"}]},"card":{"title":"Does your company have an establishment card?","help":"It is the company’s immigration file. A new company needs one before its first visa.","options":[{"id":"no","label":"No, new company","note":"The card is issued first"},{"id":"yes","label":"Yes, it has one","note":"No card fee"}]},"loc":{"title":"Where is the applicant now?","help":"Inside the UAE adds a change of status, so nobody has to leave. From abroad, the entry permit is used to fly in.","options":[{"id":"inside","label":"Inside the UAE","note":"On a visit or another visa"},{"id":"outside","label":"Outside the UAE","note":"Will enter on the entry permit"}]},"family":{"title":"Is your family joining you?","help":"Your spouse, children and parents can be added on your file.","options":[{"id":"no","label":"Just me","note":"Partner visa only"},{"id":"yes","label":"Add my family","note":"Spouse, children or parents"}]},"hasFile":{"title":"Does the holder already have a family file?","help":"A family file is opened only once. If family was added before, it already exists.","options":[{"id":"no","label":"No, open one","note":"A one-time opening fee applies"},{"id":"yes","label":"Yes, there is one","note":"No opening fee"}]},"medical":{"title":"Medical fitness test","help":"Required for every applicant aged 18 and over. Children are exempt.","options":[{"id":"normal","label":"Standard","note":"Report within 24 hours"},{"id":"vip","label":"VIP","note":"Report within 30 minutes"}]}},"lines":{"establishmentCard":"Establishment card","entryPermit":"Entry permit","entryInside":"Entry permit (inside the UAE)","entryOutside":"Entry permit (outside the UAE)","changeStatus":"Change of status","medicalStandard":"Medical test, standard","medicalVip":"Medical test, VIP","stamping":"Visa stamping","familyStamping":"Visa stamping (family)","emiratesId":"Emirates ID, 2 years","familyFile":"Family file opening"},"groups":{"partner":"You (partner)","familyFile":"Family file","adult":"Adult family member (per person)","child":"Child (per person)"},"resultTitles":{"partner":"Partner visa, Dubai mainland","family":"Family of a partner or investor"},"notes":{"partner":"The visa runs for 2 years and is renewed while you keep your share in the company.","card":"The establishment card is issued once per company. Later visas on the same company skip this fee.","inside":"Inside the UAE, the change of status fee is added, so nobody needs to leave the country.","familyFile":"The family file is opened only once. Family members added later skip this fee.","deposit":"Partner and investor sponsors also pay a refundable immigration deposit of {deposit} per family member, not included above.","general":"Government fees only. Our service fee, VAT, health insurance and any attestation are quoted separately."}}},"maid-visa.json":{"calculator":{"title":"Maid Visa Calculator","badge":"Typical costs","footer":"Free · No sign-up · Every cost listed line by line","consultText":"Not sure which route suits you?","consultLink":"Get a free consultation","resultLabel":"Your estimate","totalLabel":"Estimated total","whatsappButton":"Get our service fee on WhatsApp","notIncludedTitle":"Not included in this estimate","notIncluded":["Our service fee and VAT","Recruitment agency fees, if you hire through one","The worker’s flight to the UAE","Salary, annual leave and the ticket home at the end of service"],"peopleTitle":"How many workers?","peopleHelp":"Not used on this calculator.","directSuffix":"with deposit","questions":{"route":{"title":"How will you sponsor?","help":"There are two ways to bring a domestic worker on a two-year visa.","options":[{"id":"tadbeer","label":"Tadbeer centre","note":"One package price"},{"id":"direct","label":"Sponsor directly","note":"On your own file"}]},"loc":{"title":"Where is the worker now?","help":"Inside the UAE, the visit visa is changed to a residence visa without leaving the country.","options":[{"id":"inside","label":"Inside the UAE","note":"On a visit or tourist visa"},{"id":"outside","label":"Outside the UAE","note":"Arriving on an entry permit"}]},"medical":{"title":"Medical fitness test","help":"Every domestic worker takes a blood test and chest X-ray at a DHA centre.","options":[{"id":"normal","label":"Standard","note":"Report within 24 hours"},{"id":"vip","label":"VIP","note":"Report within 30 minutes"}]}},"groups":{"tadbeer":"Tadbeer centre package","direct":"Domestic worker, 2-year visa","deposit":"Refundable deposit"},"lines":{"tadbeerPackage":"Package price, 2 years (typical from)","directSponsorship":"Permit, visa, Emirates ID and MOHRE contract (typical from)","medicalStandard":"Medical test, standard","medicalVip":"Medical test, VIP","insurance":"Health insurance, basic plan, 2 years","deposit":"Security deposit (refundable)"},"resultTitles":{"tadbeer":"Maid visa through a Tadbeer centre","direct":"Maid visa, direct sponsorship"},"summary":{"route":"Route","inside":"Worker inside the UAE","outside":"Worker outside the UAE","medical":"Medical"},"notes":{"general":"Typical figures for budgeting. The final amounts are confirmed when your application is filed.","tadbeer":"This is the centre’s own package price, not a government fee. For two years, centres usually quote {maidTadbeerPackage} to {maidTadbeerPackageTop}, and that covers the permit, medical test, Emirates ID and basic insurance.","direct":"Direct sponsorship usually comes to {maidDirectSponsorship} to {maidDirectSponsorshipTop} before the deposit. The starting figure is used here.","deposit":"The deposit is refundable. It is not a fee.","insurance":"Health insurance has been compulsory for domestic workers since January 2025. A basic plan starts at about {maidInsuranceYear} a year.","inside":"Inside the UAE, the worker’s visit visa is changed to a residence visa, so there is no need to leave the country.","outside":"From abroad, the worker enters on the entry permit and completes the medical test and Emirates ID after arrival."}}},"medical-fitness-test.json":{"calculator":{"title":"Medical Test Fee Calculator","badge":"Live Government Fees","footer":"Free · No sign-up · Centre fees per person","consultText":"Not sure which test applies?","consultLink":"Get a free consultation","resultLabel":"Your estimate","resultTitle":"Visa medical fitness test","totalLabel":"Total test fees","whatsappButton":"Book these tests on WhatsApp","notIncludedTitle":"Not included in this estimate","notIncluded":["Extra tests or specialist referrals a doctor may order","Treatment and retest fees if a result needs follow-up","Residence visa, Emirates ID and insurance fees","Our service fee and VAT"],"peopleTitle":"Who is being tested?","peopleHelp":"Count everyone aged 18 or over. Children under 18 usually do not need the test.","peopleAdults":"18 or over, test needed","peopleChildren":"Under 18, usually exempt","adultGroup":"Adult (per person)","childGroup":"Child under 18 (per person)","childLine":"Usually no test needed","lineStandard":"Medical fitness test, standard","lineVip":"Medical fitness test, VIP","summarySpeed":"Service: {speed}","summaryChannel":"Booked: {channel}","summaryPeople":"People: {people}","questions":{"speed":{"title":"How fast do you need the result?","help":"Both levels cover the same blood test and chest X-ray. VIP buys a quicker slot and result.","options":[{"id":"standard","label":"Standard","note":"Result normally within 24 to 48 hours"},{"id":"vip","label":"VIP","note":"Same day, sometimes in 30 minutes"}]},"channel":{"title":"Where will the test be booked?","help":"Amer and typing centres add their own charge to the centre fee.","options":[{"id":"online","label":"Online or at the centre","note":"The lower rate"},{"id":"amer","label":"Through an Amer centre","note":"Includes the Amer charge"}]}},"notes":{"children":"Children under 18 are usually exempt. Some emirates and visa types differ, so we check before booking.","dubai":"Amounts are the Dubai (DHA) rates on our fee sheet. Abu Dhabi and the Northern Emirates can differ slightly.","validity":"A result stays usable for about 2 months. Finish the visa within that time or the test may need to be repeated.","general":"Government and centre fees only. We confirm the exact amount before you pay anything."}}},"newborn-visa.json":{"calculator":{"title":"Newborn Visa Calculator","badge":"Live Government Fees","footer":"Free · No sign-up · Estimated government fees, line by line","consultText":"Not sure which option fits?","consultLink":"Get a free consultation","consultMessage":"Hello Brightlink, I would like a free consultation about my newborn’s visa.","routeTitle":"The sponsoring parent’s visa","routeHelp":"It sets the Emirates ID and residence fees for your baby.","routes":[{"id":"employee","label":"Employment visa","note":"2 years, from an employer"},{"id":"investor","label":"Partner or investor visa","note":"2 years, a deposit may apply"},{"id":"golden","label":"Golden Visa","note":"10 years"}]},"dubaiCalculator":{"title":"Newborn Visa Calculator","badge":"Live Government Fees","footer":"Free · No sign-up · Every government fee itemised","consultText":"Not sure which option fits?","consultLink":"Get a free consultation","resultLabel":"Your estimate","resultTitle":"Newborn visa","totalLabel":"Total government fees","whatsappButton":"Get service fee on WhatsApp","notIncludedTitle":"Not included in this estimate","notIncluded":["The baby’s passport, set by your embassy","Health insurance for the baby","Marriage certificate attestation","Our service fee and VAT"],"peopleTitle":"Your baby","peopleHelp":"One newborn per estimate.","summaryArabic":"Birth certificate: Arabic only","summaryEnglish":"Birth certificate: Arabic and English","questions":{"sponsor":{"title":"The sponsoring parent’s visa","help":"Its type sets what you pay for the Emirates ID and stamping.","options":[{"id":"employee","label":"Employment visa","note":"2 years, from an employer"},{"id":"investor","label":"Partner or investor visa","note":"2 years, business or property"},{"id":"golden","label":"Golden Visa","note":"10 years, any route"}]},"nbEnglish":{"title":"Birth certificate: Arabic only, or English too?","help":"The Arabic certificate is required. The English one is optional and has its own fee.","options":[{"id":"no","label":"Arabic only","note":"The required certificate"},{"id":"yes","label":"Arabic and English","note":"Adds the English certificate fee"}]}},"notes":{"general":"Government fees only. Our service fee and VAT are quoted separately.","passport":"The baby’s passport is not included. Its fee and timing depend on your embassy.","deadline":"Apply within 120 days of the birth to avoid daily fines.","golden":"With a Golden Visa sponsor, the baby’s residence and Emirates ID follow the 10-year visa."}}},"property-revaluation.json":{"calculator":{"footer":"Dubai Land Department fees only. Our own service charge is quoted separately, in writing.","title":"DLD Valuation Fee Calculator","badge":"Live Government Fees","consultText":"Not sure which valuation your property needs?","consultLink":"Ask us for free","resultLabel":"Your estimate","totalLabel":"Total DLD fees","whatsappButton":"Get service fee on WhatsApp","notIncludedTitle":"Not included in this estimate","peopleTitle":"","peopleHelp":"","notIncluded":["Our service charge, quoted in writing first","Extra DLD charges for very large or unusual properties","Transfer fees for a sale (other than the Hiba gift fee shown)","The visa, Emirates ID or medical fees that follow"],"questions":{"type":{"title":"What kind of property is it?","help":"The DLD valuation fee depends on the type of property. Commercial units and land start at the amount shown.","options":[{"id":"residential","label":"Apartment or villa","note":"Residential unit"},{"id":"commercial","label":"Commercial unit","note":"Office, shop or warehouse"},{"id":"land","label":"Land or plot","note":"A land parcel in Dubai"}]},"purpose":{"title":"What is the valuation for?","help":"The fee is the same, but the purpose changes how we prepare the case.","options":[{"id":"visa","label":"Golden or Retirement Visa","note":"Proving the value threshold"},{"id":"gift","label":"Gift to family (Hiba)","note":"Adds the 0.125% gift fee"},{"id":"mortgage","label":"Mortgage or refinance","note":"Equity release or new terms"},{"id":"estate","label":"Inheritance or court","note":"Estate planning or a dispute"},{"id":"tax","label":"Corporate tax or audit","note":"Asset reporting"},{"id":"transfer","label":"Sale or transfer","note":"Minimum value for the transfer fee"}]},"count":{"title":"How many properties?","help":"Several properties can be valued together, for example to reach a Golden Visa threshold. Each one carries its own DLD fee.","options":[{"id":"1","label":"One property","note":"A single certificate"},{"id":"2","label":"Two properties","note":"Combined portfolio"},{"id":"3","label":"Three properties","note":"Combined portfolio"},{"id":"4","label":"Four properties","note":"Combined portfolio"}]},"value":{"title":"Roughly what is it worth today?","help":"The Hiba gift fee is 0.125% of the value the DLD certifies. Pick the nearest figure for a rough idea.","options":[{"id":"1000000","label":"About AED 1 million","note":""},{"id":"2000000","label":"About AED 2 million","note":""},{"id":"3000000","label":"About AED 3 million","note":""},{"id":"5000000","label":"About AED 5 million","note":""},{"id":"10000000","label":"About AED 10 million","note":""}]}},"resultTitles":{"residential":"DLD valuation, residential","commercial":"DLD valuation, commercial","land":"DLD valuation, land"},"groupTitle":"Dubai Land Department (per property)","giftGroupTitle":"Hiba gift transfer","lines":{"residential":"Valuation fee, residential","commercial":"Valuation fee, commercial (from)","land":"Valuation fee, land (from)","knowledge":"Knowledge and innovation fees","gift":"Gift fee, 0.125% of {value}"},"summary":{"properties":"Properties valued: {n}","purpose":"For: {label}"},"notes":{"general":"DLD fees as published for 2026. The final amount depends on the property's type and size and is confirmed on the DLD system before you pay.","from":"Commercial and land valuations start at this amount; larger units cost more.","gift":"The gift fee is worked out on the certified value, so the real figure follows the certificate."}}},"property-visa.json":{"calculator":{"title":"Property Visa Calculator","badge":"Live Government Fees","footer":"Free · No sign-up · Every government fee itemised","consultText":"Not sure which visa fits?","consultLink":"Get a free consultation","resultLabel":"Your estimate","totalLabel":"Total government fees","whatsappButton":"Get service fee on WhatsApp","notIncludedTitle":"Not included in this estimate","notIncluded":["Health insurance","Our service fee and VAT","Attestation of marriage or birth certificates","A new DLD valuation, if your title deed price is out of date"],"peopleTitle":"Who is joining you?","peopleHelp":"Count your spouse, children and parents.","dependentPeopleTitle":"Who are you adding?","dependentPeopleHelp":"Count the family members joining the property visa holder.","questions":{"visa":{"title":"Which property visa?","help":"It depends on your property’s value and your age.","options":[{"id":"golden","label":"10-year Golden Visa","note":"Property worth AED 2M or more"},{"id":"retirement","label":"5-year Retirement Visa","note":"AED 1M+ property, age 55+"},{"id":"investor","label":"2-year Investor Visa","note":"Under AED 2M, no minimum"},{"id":"dependent","label":"Family of a holder","note":"Join an existing property visa"}]},"holder":{"title":"Which visa does the holder have?","help":"Family members get the same visa type as the property owner.","options":[{"id":"golden","label":"10-year Golden Visa","note":"Property Golden Visa holder"},{"id":"retirement","label":"5-year Retirement Visa","note":"Retirement Visa holder"},{"id":"investor","label":"2-year Investor Visa","note":"Property investor visa holder"}]},"loc":{"title":"Where are you now?","help":"Inside the UAE adds a change of status. From abroad, the entry permit is used instead.","options":[{"id":"inside","label":"Inside the UAE","note":"Currently in the country"},{"id":"outside","label":"Outside the UAE","note":"Currently abroad"}]},"family":{"title":"Is your family joining you?","help":"Your spouse and children can get the same visa on your file.","options":[{"id":"no","label":"Just me","note":"Property owner only"},{"id":"yes","label":"Add my family","note":"Spouse, children or parents"}]},"hasFile":{"title":"Does the holder already have a family file?","help":"A family file is opened only once. If family was added before, it already exists.","options":[{"id":"no","label":"No, open one","note":"A one-time opening fee applies"},{"id":"yes","label":"Yes, there is one","note":"No opening fee"}]},"medical":{"title":"Medical fitness test","help":"Required for every applicant aged 18 and over. Children are exempt.","options":[{"id":"normal","label":"Standard","note":"Report within 24 hours"},{"id":"vip","label":"VIP","note":"Report within 30 minutes"}]}},"notes":{"general":"Government fees only. Our service fee, VAT, health insurance and any attestation are quoted separately.","golden":"DLD blocks the property for the length of the visa. You can renew for as long as you keep it.","retirement":"You must be 55 or over. The visa renews every 5 years while you keep the property.","investor":"A police clearance certificate is needed on this route. The visa renews every 2 years while you own the property.","inside":"Inside the UAE, the change of status fee is added, so nobody needs to leave the country.","familyFile":"The family file is opened only once. Family members added later skip this fee."}}},"rak-golden-visa.json":{"calculator":{"title":"RAK Golden Visa Calculator","badge":"Live Government Fees","footer":"Estimated government fees. Insurance and our service fees are quoted on WhatsApp.","consultText":"Not sure your property qualifies?","consultLink":"Get a free check","consultMessage":"Hello Brightlink, I would like a free check of my Ras Al Khaimah property for the Golden Visa.","routeTitle":"Who is applying?","routeHelp":"The property investor, or a family member joining a Golden Visa holder.","routes":[{"id":"principal","label":"Property investor","note":"Main applicant, property in Ras Al Khaimah"},{"id":"family","label":"Family member","note":"Joining a Golden Visa holder"}]}},"residency-calculator.json":{"categories":{"family_golden":"Family Golden Visa","newborn_golden":"Newborn Golden Visa","family_employment":"Family Visa, Employment Sponsor","newborn_employment":"Newborn Visa, Employment Sponsor","family_freezone_investor":"Family Visa, Partner / Investor Sponsor","newborn_freezone_investor":"Newborn Visa, Partner / Investor Sponsor","rak_property_golden":"RAK Golden Visa, Property Investor","ad_property_golden":"Abu Dhabi Golden Visa, Property Investor"},"emirates":{"abu_dhabi":"Abu Dhabi","dubai":"Dubai","sharjah":"Sharjah","ajman":"Ajman","umm_al_quwain":"Umm Al Quwain","ras_al_khaimah":"Ras Al Khaimah","fujairah":"Fujairah"},"steps":{"stepOf":"Step {n} of {total}","back":"Back","live":"Live","changeAnswer":"Change this answer","from":"from","quoteTag":"WhatsApp quote","newbornTag":"Newborn","peopleCount":"{n} applying","oneApplicant":"1 applying"},"questions":{"emirate":{"title":"Which emirate is the visa for?","help":"Pick the emirate where the residence visa will be issued.","dubaiNote":"Quoted on WhatsApp","dubaiFromNote":"From {amount}"},"app":{"title":"New visa or renewal?","help":"A renewal has no entry permit or change of status.","newLabel":"New visa","newNote":"First residence visa on this route","renewLabel":"Renewal","renewNote":"Renewing a dependant’s existing visa","principalRenewNote":"Main applicant renewals are quoted on WhatsApp"},"file":{"title":"Does the sponsor’s file need to be opened?","help":"The sponsor file is opened once per sponsor, not for each family member.","existsLabel":"Already open","existsNote":"No opening fee","requiredLabel":"Needs opening","requiredNote":"{amount}, charged once"},"fileNewborn":{"title":"Does the parent already have a family file?","help":"No file opening fee was set for newborn applications. If there is no file yet, we check it with you first.","existsLabel":"Yes, there is one","existsNote":"Nothing to add","requiredLabel":"No, or not sure","requiredNote":"We review it with you"},"deposit":{"title":"Does a new deposit have to be paid?","help":"Partner and investor sponsors can be asked for a deposit for each dependant. It is shown on its own line, apart from the fees.","yesLabel":"Yes, a new deposit","yesNote":"{amount} per dependant","noLabel":"No","noNote":"Already paid, or not asked for"},"depositRenewal":{"title":"Has a fresh deposit been asked for?","help":"A deposit already paid is not collected again on renewal. Only choose yes if a new one has been requested.","yesLabel":"Yes, a new one was requested","yesNote":"{amount} per dependant","noLabel":"No","noNote":"The existing deposit stays in place"}},"people":{"title":"Who is applying?","help":"Add a card for each family member. Ages are worked out on the application date.","principalTitle":"About you","principalHelp":"Your age on the application date sets the medical test.","newbornTitle":"Your baby","newbornHelp":"Add a card for each baby, for example twins.","applicant":"Family member {n}","principal":"Main applicant","baby":"Baby {n}","dob":"Date of birth","orAge":"or age","agePlaceholder":"Age","ageIs":"Age on the application date: {age}","where":"Where are they now?","whereSelf":"Where are you now?","inside":"Inside the UAE","outside":"Outside the UAE","born":"Where was the baby born?","bornInside":"In the UAE","bornOutside":"Outside the UAE","attestation":"Birth certificate MOFA attestation ({amount})","attestationNeeded":"Include it","attestationDone":"Already done or not required","medical":"Medical test","medicalNormal":"Normal","medicalVip":"VIP","medicalUnder18":"Under 18: no medical fee","medicalNeedsAge":"Enter the age first","add":"Add another family member","addBaby":"Add another baby","remove":"Remove","appDate":"Application date","appDateHelp":"Ages are counted on this date, in UAE time.","continue":"See the estimate","missing":{"age":"Add a date of birth or an age for {who}.","location":"Choose where {who} is now.","medical":"Choose the medical test for {who}.","application_date":"Add the application date.","no_applicants":"Add at least one person.","principal_count":"This route is for the main applicant only."}},"lines":{"entry_permit":"Entry permit","change_status":"Change of status","medical_normal":"Medical test, normal","medical_vip":"Medical test, VIP","emirates_id":"Emirates ID","issue_residence":"Residence visa issue","birth_attestation":"Birth certificate MOFA attestation","property_valuation":"Property valuation, online through UAE PASS","sponsor_file":"Sponsor file opening","dependent_deposit":"Dependant deposit"},"bands":{"newborn":"newborn","under_18":"under 18","18_plus":"18 or over"},"result":{"label":"Your estimate","years":"{years}-year visa","newApp":"New visa","renewal":"Renewal","age":"age {age}","inside":"inside the UAE","outside":"outside the UAE","subtotal":"Subtotal","sponsorTitle":"Sponsor, once","government":"Government fee estimate","depositTitle":"Paid separately","depositLine":"Dependant deposit, {n} × {amount}","known":"Known amount before quotes","pendingTitle":"Still to be quoted","insurance":"Mandatory insurance","insuranceValue":"Quote required","service":"Our service fees","serviceValue":"Ask on WhatsApp","wording":["Estimated government fees only.","Insurance is mandatory and must be provided or arranged before the residence visa is issued.","Insurance premiums and our service fees are quoted separately. Message us on WhatsApp for your own quotation.","A separate dependant deposit may apply where shown."],"source":"Rates as of {date}. No VAT, typing, courier or other charges have been added.","whatsappButton":"Get Full Quote on WhatsApp","copy":"Copy","copied":"Copied","edit":"Edit","restart":"Start over"},"notes":{"renewal":"A renewal has no entry permit or change of status. The ID, residence visa and any medical test are counted again.","newborn_renewal_routed":"A newborn’s renewal is priced as the matching family visa, using the child’s current age. The birth certificate is not attested again.","newborn_file_review":"No family file fee was set for newborn applications, so none is added. We check the file with you before you pay anything.","newborn_biometrics":"Babies and children under 15 do not give Emirates ID fingerprints.","renewal_deposit":"You said a fresh deposit was requested. A deposit already paid is never added again automatically.","deposit_refund":"The deposit is held separately from the fees. Ask us about its release conditions before paying.","principal_eligibility":"This shows the costs only. We check that the property qualifies before you apply.","valuation":"The Abu Dhabi property valuation is included for a new application."},"quotes":{"dubai":{"title":"Dubai pricing is quoted on WhatsApp","text":"Our calculator covers the other emirates. Send us your details and we will price the Dubai application for you."},"emirate_scope":{"title":"This route is for another emirate","text":"This Golden Visa route is limited to its own emirate. Message us and we will tell you which route fits your property."},"principal_renewal":{"title":"Main applicant renewals are quoted on WhatsApp","text":"Renewal fees for the main property investor were not set in our calculator. We will price your renewal by hand."},"newborn_outside":{"title":"Babies born outside the UAE need a quote","text":"The newborn rates apply to births in the UAE. A baby born abroad usually follows the family visa route, so we price it for you."},"unknown_category":{"title":"This route is quoted on WhatsApp","text":"We do not show a calculated price for this route. Send us your details and we will come back with the full cost."},"missing_rate":{"title":"This price needs checking","text":"One of the fees for this route is not on our rate sheet yet. Message us and we will confirm it."},"button":"Ask on WhatsApp"},"whatsapp":{"intro":"Hello Brightlink, I would like a full quote. My details from the calculator:","emirate":"Emirate","category":"Category","application":"New or renewal","people":"Family size","applicant":"Applicant {n}","medical":"medical {choice}","noMedical":"no medical","attestation":"MOFA attestation {choice}","attestationYes":"included","attestationNo":"already done or not required","sponsorFile":"Sponsor file","fileRequired":"needs opening","fileExists":"already open","fileReview":"no family file yet, please review","deposit":"Deposit","depositYes":"new deposit required, {amount}","depositNo":"not required now","notAsked":"not applicable","estimate":"Government estimate","quote":"Price shown","quoteValue":"quote needed","date":"Application date","ending":"Please send me the insurance and service fee quote."},"familyGolden":{"title":"Family Golden Visa Calculator","badge":"Live Government Fees","consultText":"Not sure what applies?","consultLink":"Ask us","routeTitle":"Who are you adding?","routeHelp":"Family of a Golden Visa holder, outside Dubai.","routes":[{"id":"family","label":"Family of a Golden Visa holder","note":"Spouse, children or parents"}],"consultMessage":"Hello Brightlink, I have a question about adding my family to my Golden Visa."},"section":{"eyebrow":"Cost calculator","headingBefore":"Work out the ","headingHighlight":"government fees","text":"Pick the emirate, add each family member and see the estimated government fees line by line. Insurance and our service fees are quoted on WhatsApp."}},"tasheel-services.json":{"calculator":{"title":"MOHRE Fee Calculator","badge":"Live Government Fees","footer":"MOHRE and Tasheel counter fees for one employee. Immigration, medical and our service fee are not included.","consultText":"Several employees or an unusual case?","consultLink":"Ask us for free","resultLabel":"Your estimate","totalLabel":"Total MOHRE fees","whatsappButton":"Get service fee on WhatsApp","notIncludedTitle":"Not included in this estimate","peopleTitle":"","peopleHelp":"","notIncluded":["Entry permit, status change and visa stamping (immigration fees)","Medical test, Emirates ID and ILOE insurance","Fines for late renewals or open violations","Our service fee and VAT"],"questions":{"transaction":{"title":"Which MOHRE transaction do you need?","help":"Prices are per employee. Pick the closest match; we confirm the rest on WhatsApp.","options":[{"id":"hire","label":"New hire (offer and labour fee)","note":"MOHRE stage of a new employee visa"},{"id":"renew","label":"Labour contract renewal","note":"Existing employee, same company"},{"id":"permit","label":"Work permit, own visa","note":"Staff on a family or Golden Visa"},{"id":"parttime","label":"Part-time or intern permit","note":"Second job, students, trainees"},{"id":"cancel","label":"Labour cancellation","note":"Employee leaving the company"}]},"education":{"title":"What is the employee's highest qualification?","help":"The offer letter fee depends on the job's skill level.","options":[{"id":"unskilled","label":"No degree","note":"Unskilled or semi-skilled role"},{"id":"ug","label":"Bachelor's degree","note":"Attested certificate needed"},{"id":"pg","label":"Master's degree","note":"Attested certificate needed"},{"id":"phd","label":"Doctorate","note":"Attested certificate needed"}]},"category":{"title":"Which MOHRE category is your company in?","help":"Your Taqeem classification sets the labour fee. It shows on your MOHRE establishment file.","options":[{"id":"cat1","label":"Category 1","note":"Lowest labour fee"},{"id":"cat2","label":"Category 2","note":"Most small companies"},{"id":"cat3","label":"Category 3","note":"Highest labour fee"}]},"renewCat":{"title":"Which renewal tier is your company in?","help":"Our price list covers Category 2 and Category 3. For Category 1, message us for the figure.","options":[{"id":"cat2","label":"Category 2","note":"Standard tier"},{"id":"cat3","label":"Category 3","note":"Highest tier"}]},"skill":{"title":"Is the job skilled or unskilled?","help":"MOHRE prices renewals slightly differently for each.","options":[{"id":"skilled","label":"Skilled","note":"Degree-level or specialist role"},{"id":"unskilled","label":"Unskilled","note":"General or labour role"}]}},"resultTitles":{"hire":"New hire, MOHRE stage","renew":"Labour contract renewal","permit":"Work permit for an employee on their own visa","parttime":"Part-time or intern work permit","cancel":"Labour cancellation"},"group":"MOHRE and Tasheel counter","lines":{"offer":"Offer letter","labourInsurance":"Labour insurance","labourFee":"MOHRE labour fee","renewalTyping":"Renewal typing","renewalPayment":"MOHRE renewal submission","workPermit":"MOHRE work permit","partTimePermit":"Part-time work permit","submission":"Submission","labourCancel":"Labour cancellation","cancelSubmission":"Labour submission"},"summary":{"education":"Qualification","category":"Company category","skill":"Job type"},"notes":{"hire":"These are only the MOHRE steps. The entry permit, medical test, Emirates ID and stamping follow through immigration.","renew":"Start before the contract end date. Late renewal can bring fines from AED {fine} upwards.","permit":"The employee keeps their own residence visa, so no entry permit, medical or stamping is needed.","parttime":"Each intern or part-time employee needs their own permit, even for a short placement.","cancel":"Immigration cancellation is a separate step after labour cancellation. Agree the final settlement first.","general":"Amounts come from the MOHRE fees on our current fee sheet and are paid against official receipts."}}},"tawjeeh-services.json":{"calculator":{"title":"Tawjeeh Fee Calculator","badge":"Live Government Fees","footer":"Free · No sign-up · Government fee per worker","consultText":"Not sure who needs the session?","consultLink":"Ask us for free","resultLabel":"Your estimate","totalLabel":"Total government fees","whatsappButton":"Book these sessions on WhatsApp","notIncludedTitle":"Not included in this estimate","notIncluded":["Our service charge, quoted in writing first","Work permit, labour card and visa fees","Any MOHRE fine for a late or missed session","Transport to the centre for in-person sessions"],"peopleTitle":"","peopleHelp":"","groupTitle":"Tawjeeh session (per worker)","line":"Tawjeeh session fee","resultTitle":"MOHRE Tawjeeh orientation","summary":{"reason":"Reason: {label}","format":"Format: {label}","workers":"Workers: {n}"},"questions":{"reason":{"title":"Why is the session needed?","help":"The government fee per worker is the same in each case. The reason tells us which MOHRE step the certificate is for.","options":[{"id":"new","label":"New employee","note":"First contract with this company"},{"id":"transfer","label":"Changing employer","note":"Moving to a new company"},{"id":"company","label":"New or updated company","note":"MOHRE establishment file"}]},"format":{"title":"How should the session be held?","help":"All three formats lead to the same certificate.","options":[{"id":"centre","label":"At a Tawjeeh centre","note":"In person, booked slot"},{"id":"online","label":"Online class","note":"For workers who cannot travel"},{"id":"group","label":"Group booking","note":"Several workers on one day"}]},"workers":{"title":"How many workers?","help":"Each worker pays the session fee. For a larger group, pick the nearest number and tell us the exact count on WhatsApp.","options":[{"id":"1","label":"1 worker"},{"id":"2","label":"2 workers"},{"id":"3","label":"3 workers"},{"id":"5","label":"5 workers"},{"id":"10","label":"10 workers"},{"id":"20","label":"20 workers"}]}},"notes":{"general":"This is the MOHRE Tawjeeh fee on our fee sheet. We confirm the amount before you pay anything.","group":"Group days are arranged with the centre, so tell us your preferred dates early.","company":"For a new company file we check which staff still need the session before booking."}}},"ui.json":{"calc":{"close":"Close","live":"Live","answersAria":"Your answers","changeAnswer":"Change this answer","stepOf":"Step {n} of {total}","from":"from","adults":"Adults","children":"Children","adultOne":"{n} adult","adultMany":"{n} adults","childOne":"{n} child","childMany":"{n} children","fewer":"Fewer {label}","more":"More {label}","continue":"Continue","messageEnding":"Please send me your service fee and the next steps.","amerHide":"Hide Amer centre comparison","amerShow":"Compare with Amer centre prices","amerOnline":"Online, through UAE Pass","amerCentre":"At an Amer centre","amerSaving":"Filing online saves about {amount} in government fees, and we handle the online filing for you.","copy":"Copy","copied":"Copied","edit":"Edit","restart":"Start over","back":"Back"},"serviceCalc":{"statusEligible":"Eligible","statusRoute":"Recommended route","statusReview":"Further review required","serviceStep":"What do you need a price for?","quoteMessage":"Hello Brightlink, I would like a quote.","msgIntro":"Hello Brightlink, I used the {calc} calculator on your website.","msgEstimate":"Estimate: {v}","msgQuoteNeeded":"quote needed","msgResult":"Result: {v}","msgEnding":"Please send me an exact quote.","eyebrow":"INSTANT COST CALCULATOR","headingBefore":"See Your Visa Cost ","headingHighlight":"Update Live","text":"Choose your service, answer a few questions, and the estimate refreshes as you tap. No hidden charges.","progress":"{done} of {total} done","complete":"{pct}% complete","continue":"Continue","live":"Live estimate","currency":"AED","startingCost":"Estimated starting cost","quoted":"Quoted after review","hintChoose":"Choose a service to begin","hintNext":"Answer the next question","hintReady":"Your estimate is ready","hintKeepGoing":"Keep going for your total","placeholderRows":["Visa type","Your details","Typical time"],"sendQuote":"Send Me This Quote","getQuote":"Get My Exact Quote","advisor":"Talk to an Advisor","footnote":"Indicative starting price. Your quote itemises every government fee."}},"virtual-work-visa.json":{"calculator":{"title":"Virtual Work Visa Calculator","badge":"Live Government Fees","footer":"Free · No sign-up · Every government fee itemised","consultText":"Not sure you qualify?","consultLink":"Get a free consultation","resultLabel":"Your estimate","resultTitle":"Virtual work visa, 1 year","totalLabel":"Total estimated government fees","whatsappButton":"Get service fee on WhatsApp","notIncludedTitle":"Not included in this estimate","notIncluded":["Health insurance","Fees for family members you sponsor","Our service fee, quoted separately"],"notIncludedIcp":["Health insurance, which is mandatory and must be in place before the residence is issued (premium quoted on request)","Fees for family members you sponsor","Our service fee, quoted separately"],"peopleTitle":"Who is applying?","peopleHelp":"The calculator covers the remote worker. Family members are quoted separately.","questions":{"route":{"title":"Which emirate will you live in?","help":"Dubai visas are issued by the GDRFA. The other six emirates are handled by the ICP, with a different fee schedule.","options":[{"id":"gdrfa","label":"Dubai","note":"GDRFA"},{"id":"icp","label":"Another emirate","note":"ICP"}]},"emirate":{"title":"Which emirate?","help":"The ICP fees are the same in all six emirates.","options":[{"id":"abudhabi","label":"Abu Dhabi","note":"ICP"},{"id":"sharjah","label":"Sharjah","note":"ICP"},{"id":"ajman","label":"Ajman","note":"ICP"},{"id":"uaq","label":"Umm Al Quwain","note":"ICP"},{"id":"rak","label":"Ras Al Khaimah","note":"ICP"},{"id":"fujairah","label":"Fujairah","note":"ICP"}]},"loc":{"title":"Where are you now?","help":"Applying from inside the UAE adds the change of status fee.","options":[{"id":"outside","label":"Outside the UAE","note":"Entry permit, then travel"},{"id":"inside","label":"Inside the UAE","note":"Status changed here"}]},"medical":{"title":"Medical fitness test","help":"Taken in the UAE before the residence is issued. VIP replaces the normal test.","options":[{"id":"normal","label":"Normal","note":"Standard processing"},{"id":"vip","label":"VIP","note":"Faster report"}]}},"lines":{"entry":"Virtual work entry permit","changeStatus":"Change of status","medicalStandard":"Medical fitness test, standard","medicalNormal":"Medical fitness test, normal","medicalVip":"Medical fitness test, VIP","emiratesId":"Emirates ID, 1 year","residenceGdrfa":"Visa stamping / residence issuance","residenceIcp":"Residence issuance"},"groups":{"gdrfa":"GDRFA fees (Dubai)","icp":"ICP fees (other emirates)"},"summary":{"gdrfa":"Dubai (GDRFA)","icp":"{emirate} (ICP)","outside":"Applying from outside the UAE","inside":"Applying inside the UAE","medical":"Medical: {type}"},"notes":{"outside":"From abroad, an entry permit is issued first. You take the medical test and give Emirates ID biometrics after you arrive.","inside":"Inside the UAE, the change of status fee is added and your status is changed without leaving the country.","gdrfaMedical":"Dubai uses one standard medical test fee in this estimate.","icpMedical":"The medical test applies to applicants over 18. This estimate assumes it applies to you; we confirm it for your case before anything is paid.","general":"Estimated government fees only, for a 1-year visa. Our service fee is quoted separately."}}},"visa-cancellation.json":{"calculator":{"footer":"Government fees for an employment visa cancellation. Our own fee is quoted on WhatsApp."}}}};
// core helpers (port of lib/calc/types.ts, content/fees, content/calc-text)
const M = {};
const FEES_FLAT = {}; (function(){ for (const g in FVDATA.fees) { const v = FVDATA.fees[g]; if (v && typeof v === 'object') Object.assign(FEES_FLAT, v); } })();
const fee = k => { const v = FEES_FLAT[k]; return typeof v === 'number' ? v : (v && typeof v.amount === 'number' ? v.amount : 0); };
const ct = FVDATA.ct;
const T = name => FVDATA.text[name] || {};
const fillText = (s, vars) => String(s).replace(/\{(\w+)\}/g, (m, k) => (vars && vars[k] != null ? vars[k] : m));
const aed = n => fillText(ct.currency, { amount: Number(n).toLocaleString('en-US', { maximumFractionDigits: 2 }) });
const sumGroups = groups => groups.reduce((t, g) => t + g.lines.reduce((s, l) => s + l.amount, 0) * g.count, 0);
function withMedicalFees(opts, standard, vip){ return opts.map(o => Object.assign({}, o, { note: aed(o.id === 'vip' ? vip : standard) + ' · ' + (o.note || '') })); }
function whoText(adults, children){
 const p = [];
 if (adults > 0) p.push(fillText(adults === 1 ? ct.who.adult : ct.who.adults, { n: adults }));
 if (children > 0) p.push(fillText(children === 1 ? ct.who.child : ct.who.children, { n: children }));
 return p.join(ct.who.joiner);
}
// port of lib/family-fees.ts (Dubai family visa)
M.familyFees = (function(){
const n = fee;
const pair = k => ({ gov: n(k), amer: n(k + 'Amer') || n(k) });
const F = {
 medNormal: pair('medicalStandard'), medVip: pair('medicalVip'),
 familyFile: pair('familyFile'), familyFileGolden: pair('familyFileGolden'),
 emp: { entryInside: pair('employeeEntryInside'), entryOutside: pair('employeeEntryOutside'), changeStatus: pair('employeeChangeStatus'), stamp: pair('employeeStamping'), eid: pair('employeeEmiratesId') },
 inv: { entryInside: n('investorEntryInside'), entryOutside: n('investorEntryOutside'), changeStatus: n('investorChangeStatus'), stamp: n('investorStamping'), eid: n('investorEmiratesId') },
 golden: { immigration: n('goldenImmigration'), eid: n('goldenEmiratesId') },
 retirement: { immigration: n('retirementImmigration'), eid: n('retirementEmiratesId') },
 newborn: { bcArabic: n('newbornBirthCertArabic'), bcEnglish: n('newbornBirthCertEnglish'), bcDelivery: n('newbornBirthCertDelivery'), mofa: n('newbornMofa'), mofaDelivery: n('newbornMofaDelivery'), goldenStamp: n('newbornGoldenStamping') }
};
const fromPrices = {
 spouse: F.familyFile.gov + F.emp.entryOutside.gov + F.medNormal.gov + F.emp.eid.gov + F.emp.stamp.gov,
 child: F.emp.entryOutside.gov + F.emp.eid.gov + F.emp.stamp.gov,
 parents: F.familyFile.gov + 2 * (F.emp.entryOutside.gov + F.medNormal.gov + F.emp.eid.gov + F.emp.stamp.gov),
 newborn: F.newborn.bcArabic + F.newborn.bcEnglish + F.newborn.bcDelivery + F.newborn.mofa + F.newborn.mofaDelivery + F.emp.eid.gov + F.emp.stamp.gov
};
const sponsorLabel = ct.sponsorLabels;
function questionOrder(a){
 if (a.relative === 'newborn') return ['relative','sponsor','nbEnglish'];
 const q = ['relative','sponsor','app'];
 const twoYear = a.sponsor === 'employee' || a.sponsor === 'investor';
 if (a.app !== 'renew' && twoYear) q.push('loc');
 if (a.app !== 'renew') q.push('hasFile');
 q.push('people');
 if (a.adults > 0) q.push('medical');
 return q;
}
function isAnswered(a, key){ if (key === 'people') return a.adults + a.children > 0; return a[key] !== undefined; }
function estimate(a){
 if (questionOrder(a).some(k => !isAnswered(a, k))) return null;
 const DC = T('family-visa.json').dubaiCalculator;
 if (a.relative === 'newborn') {
  const nb = F.newborn, golden = a.sponsor === 'golden';
  const stamp = golden ? nb.goldenStamp : F.emp.stamp.gov;
  const eid = golden ? F.golden.eid : F.emp.eid.gov;
  const bc = [{ name: ct.lines.birthCertArabic, amount: nb.bcArabic }];
  if (a.nbEnglish === 'yes') bc.push({ name: ct.lines.birthCertEnglish, amount: nb.bcEnglish });
  bc.push({ name: ct.lines.birthCertDelivery, amount: nb.bcDelivery });
  const groups = [
   { title: ct.groups.birthCertificate, lines: bc, count: 1 },
   { title: ct.groups.mofa, lines: [{ name: ct.lines.mofa, amount: nb.mofa }, { name: ct.lines.mofaDelivery, amount: nb.mofaDelivery }], count: 1 },
   { title: ct.groups.residency, lines: [{ name: golden ? ct.lines.emiratesId10 : ct.lines.emiratesId2, amount: eid }, { name: golden ? ct.lines.visaStampingGolden : ct.lines.visaStamping, amount: stamp }], count: 1 }
  ];
  return { title: ct.titles.newborn, summary: [fillText(ct.summary.sponsor, { label: sponsorLabel[a.sponsor] }), fillText(ct.summary.birthCertificate, { label: a.nbEnglish === 'yes' ? ct.summary.birthCertificateBoth : ct.summary.birthCertificateArabic })], groups, total: sumGroups(groups), amerTotal: null, notes: [DC.notes.newborn] };
 }
 const renew = a.app === 'renew';
 const med = a.medical === 'vip' ? { name: ct.lines.medicalVip, amount: F.medVip.gov, amer: F.medVip.amer } : { name: ct.lines.medicalStandard, amount: F.medNormal.gov, amer: F.medNormal.amer };
 const perPerson = adult => {
  const l = [];
  switch (a.sponsor) {
  case 'employee': { const e = F.emp;
   if (!renew) { if (a.loc === 'inside') { l.push({ name: ct.lines.entryInside, amount: e.entryInside.gov, amer: e.entryInside.amer }); l.push({ name: ct.lines.changeOfStatus, amount: e.changeStatus.gov, amer: e.changeStatus.amer }); } else l.push({ name: ct.lines.entryOutside, amount: e.entryOutside.gov, amer: e.entryOutside.amer }); }
   if (adult) l.push(med);
   l.push({ name: ct.lines.emiratesId2, amount: e.eid.gov, amer: e.eid.amer });
   l.push({ name: ct.lines.visaStamping, amount: e.stamp.gov, amer: e.stamp.amer });
   return l; }
  case 'investor': { const v = F.inv;
   if (!renew) { if (a.loc === 'inside') { l.push({ name: ct.lines.entryInside, amount: v.entryInside }); l.push({ name: ct.lines.changeOfStatus, amount: v.changeStatus }); } else l.push({ name: ct.lines.entryOutside, amount: v.entryOutside }); }
   if (adult) l.push(med);
   l.push({ name: ct.lines.emiratesId2, amount: v.eid });
   l.push({ name: ct.lines.visaStampingFamily, amount: v.stamp });
   return l; }
  case 'golden':
   l.push({ name: ct.lines.immigrationVisa, amount: F.golden.immigration }); if (adult) l.push(med); l.push({ name: ct.lines.emiratesId10, amount: F.golden.eid }); return l;
  default:
   l.push({ name: ct.lines.immigrationFees, amount: F.retirement.immigration }); if (adult) l.push(med); l.push({ name: ct.lines.emiratesId5, amount: F.retirement.eid }); return l;
  }
 };
 const groups = [];
 if (!renew && a.hasFile === 'no') { const golden = a.sponsor === 'golden'; const ff = golden ? F.familyFileGolden : F.familyFile;
  groups.push({ title: ct.groups.familyFile, lines: [{ name: golden ? ct.lines.familyFileGolden : ct.lines.familyFile, amount: ff.gov, amer: ff.amer }], count: 1 }); }
 if (a.adults > 0) groups.push({ title: ct.groups.adult, lines: perPerson(true), count: a.adults });
 if (a.children > 0) groups.push({ title: ct.groups.childUnder18, lines: perPerson(false), count: a.children });
 const who = whoText(a.adults, a.children);
 const summary = [fillText(ct.summary.sponsor, { label: sponsorLabel[a.sponsor] }), renew ? ct.summary.renewal : ct.summary.newVisa, who];
 if (a.adults > 0) summary.push(fillText(ct.summary.medical, { label: a.medical === 'vip' ? ct.summary.medicalVip : ct.summary.medicalStandard }));
 if (!renew && a.loc) summary.push(a.loc === 'inside' ? ct.summary.inside : ct.summary.outside);
 const tips = DC.notes, notes = [];
 if (renew) notes.push(tips.renewal); else { if (a.loc === 'inside') notes.push(tips.inside); if (a.hasFile === 'no') notes.push(tips.familyFile); }
 if (a.adults > 0 && a.children > 0) notes.push(tips.medical);
 notes.push(tips.general);
 if (a.sponsor === 'investor') notes.push(DC.notes.investor.replace('{deposit}', n('investorDeposit').toLocaleString('en-US')));
 if (a.relative === 'parents') notes.push(DC.notes.parents);
 const amerOk = a.sponsor === 'employee';
 const amerTotal = amerOk ? groups.reduce((t, g) => t + g.lines.reduce((s, l) => s + (l.amer != null ? l.amer : l.amount), 0) * g.count, 0) : null;
 return { title: a.sponsor === 'employee' ? ct.titles.familyEmployee : ct.titles.family, summary, groups, total: sumGroups(groups), amerTotal, notes };
}
return { F, fromPrices, sponsorLabel, questionOrder, isAnswered, estimate };
})();
M.family = (function(){
const c = T('family-visa.json').dubaiCalculator;
const FF = M.familyFees;
const preset = r => r === 'spouse' ? { adults: 1, children: 0 } : r === 'child' ? { adults: 0, children: 1 } : r === 'parents' ? { adults: 2, children: 0 } : { adults: 0, children: 0 };
return {
 text: c, firstKey: 'relative', firstIcon: id => ({ spouse: 'spouse', child: 'child', parents: 'parents', newborn: 'newborn' })[id],
 fromPrice: id => FF.fromPrices[id],
 start: i => Object.assign(preset(i && i.relative), { relative: i && i.relative, sponsor: i && i.sponsor, app: i && i.app }),
 order: a => FF.questionOrder(a), isAnswered: (a, k) => FF.isAnswered(a, k),
 peopleConfirmed: a => a.relative === 'spouse',
 question(key, a){
  const qs = c.questions;
  const q = key === 'sponsor' && a.relative === 'newborn' ? qs.newbornSponsor : qs[key];
  if (!q) return { title: c.peopleTitle, help: c.peopleHelp, opts: [] };
  let opts = q.options.map(o => Object.assign({}, o));
  if (key === 'sponsor' && a.relative !== 'newborn' && opts[0]) opts[0].tag = ct.mostCommon;
  if (key === 'medical') opts = withMedicalFees(opts, fee('medicalStandard'), fee('medicalVip'));
  return { title: q.title, help: q.help, opts };
 },
 people: ct.people.family,
 choose(prev, key, id){
  const next = Object.assign({}, prev, { [key]: id });
  if (key === 'relative' && prev.relative === undefined) Object.assign(next, preset(id));
  else if (key === 'relative' && prev.relative !== id) Object.assign(next, preset(id), { sponsor: undefined, app: undefined, loc: undefined, hasFile: undefined, medical: undefined, nbEnglish: undefined });
  if (key === 'app' && id === 'renew') Object.assign(next, { loc: undefined, hasFile: undefined });
  if (key === 'sponsor' && (id === 'golden' || id === 'retirement')) next.loc = undefined;
  return next;
 },
 estimate: a => FF.estimate(a),
 notIncluded: a => a.relative === 'newborn' ? c.newbornNotIncluded : c.notIncluded,
 messages: ct.messages.family
};
})();
// port of lib/calc/residency.ts (other-emirates engine, fils arithmetic)
M.res = (function(){
const DEPENDENT = ['sponsor_file','entry_permit','change_status','medical_normal','medical_vip','emirates_id','issue_residence'];
const NEWBORN = ['birth_attestation','emirates_id','issue_residence'];
const PRINCIPAL = ['entry_permit','change_status','medical_normal','medical_vip','emirates_id','issue_residence'];
const CATEGORIES = {
 family_golden: { prefix: 'fg', applicant: 'dependent', scope: 'all_except_dubai', validityYears: 10, renewal: 'family_golden', fees: DEPENDENT },
 newborn_golden: { prefix: 'nbg', applicant: 'newborn', scope: 'all_except_dubai', validityYears: 10, renewal: 'family_golden', fees: NEWBORN },
 family_employment: { prefix: 'fe', applicant: 'dependent', scope: 'all_except_dubai', validityYears: 2, renewal: 'family_employment', fees: DEPENDENT },
 newborn_employment: { prefix: 'nbe', applicant: 'newborn', scope: 'all_except_dubai', validityYears: 2, renewal: 'family_employment', fees: NEWBORN },
 family_freezone_investor: { prefix: 'ffz', applicant: 'dependent', scope: 'all_except_dubai', validityYears: 2, renewal: 'family_freezone_investor', fees: DEPENDENT.concat('dependent_deposit') },
 newborn_freezone_investor: { prefix: 'nbfz', applicant: 'newborn', scope: 'all_except_dubai', validityYears: 2, renewal: 'family_freezone_investor', fees: NEWBORN.concat('dependent_deposit') },
 rak_property_golden: { prefix: 'rakpg', applicant: 'principal', scope: 'ras_al_khaimah', validityYears: 10, renewal: 'manual_quote', fees: PRINCIPAL },
 ad_property_golden: { prefix: 'adpg', applicant: 'principal', scope: 'abu_dhabi', validityYears: 10, renewal: 'manual_quote', fees: PRINCIPAL.concat('property_valuation') }
};
const EMIRATES = ['abu_dhabi','dubai','sharjah','ajman','umm_al_quwain','ras_al_khaimah','fujairah'];
const isCategory = v => typeof v === 'string' && v in CATEGORIES;
const isEmirate = v => EMIRATES.indexOf(v) >= 0;
const pascal = code => code.replace(/(^|_)([a-z])/g, (_, __, c) => c.toUpperCase());
const feeKey = (category, code) => CATEGORIES[category].prefix + pascal(code);
function feeFils(rates, category, code){ const v = rates[feeKey(category, code)]; if (v === undefined || v === '' || v === null) return null; const n = Number(v); return isFinite(n) ? Math.round(n * 100) : null; }
const aedFils = f => 'AED ' + (f / 100).toLocaleString('en', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
function dubaiToday(now){ return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Dubai', year: 'numeric', month: '2-digit', day: '2-digit' }).format(now || new Date()); }
const DATE = /^(\d{4})-(\d{2})-(\d{2})$/;
const parts = s => { const m = DATE.exec(s || ''); if (!m) return null; const y = +m[1], mo = +m[2], d = +m[3]; if (mo < 1 || mo > 12 || d < 1 || d > 31) return null; return { y, mo, d }; };
function completedAge(dob, onDate){ const b = parts(dob), o = parts(onDate); if (!b || !o) return null; let age = o.y - b.y; if (o.mo < b.mo || (o.mo === b.mo && o.d < b.d)) age -= 1; return age >= 0 ? age : null; }
const MAX_APPLICANTS = 12;
function estimate(rates, input){
 const category = input.category, emirate = input.emirate, application = input.application;
 if (!isCategory(category)) return { status: 'quote', reason: 'unknown_category' };
 const cat = CATEGORIES[category];
 if (!emirate) return { status: 'incomplete', reason: 'emirate' };
 if (emirate === 'dubai') return { status: 'quote', reason: 'dubai' };
 if (!isEmirate(emirate)) return { status: 'quote', reason: 'emirate_scope' };
 if (cat.scope !== 'all_except_dubai' && cat.scope !== emirate) return { status: 'quote', reason: 'emirate_scope' };
 if (application !== 'new' && application !== 'renewal') return { status: 'incomplete', reason: 'application' };
 const renewal = application === 'renewal';
 if (renewal && cat.renewal === 'manual_quote') return { status: 'quote', reason: 'principal_renewal' };
 const priceCategory = renewal ? cat.renewal : category;
 const price = CATEGORIES[priceCategory];
 const newborn = price.applicant === 'newborn';
 const flags = [];
 if (renewal) flags.push('renewal');
 if (renewal && cat.applicant === 'newborn') flags.push('newborn_renewal_routed');
 const applicants = input.applicants || [];
 if (applicants.length === 0 || applicants.length > MAX_APPLICANTS) return { status: 'incomplete', reason: 'no_applicants' };
 if (cat.applicant === 'principal' && applicants.length !== 1) return { status: 'incomplete', reason: 'principal_count' };
 if (newborn && applicants.some(a => a.location === 'outside')) return { status: 'quote', reason: 'newborn_outside' };
 const hasSponsorFile = price.fees.indexOf('sponsor_file') >= 0;
 if ((hasSponsorFile || newborn) && input.sponsorFileRequired === undefined) return { status: 'incomplete', reason: 'sponsor_file' };
 const hasDeposit = price.fees.indexOf('dependent_deposit') >= 0;
 if (hasDeposit && input.depositRequired === undefined) return { status: 'incomplete', reason: 'deposit' };
 const need = code => feeFils(rates, priceCategory, code);
 const out = [];
 for (let i = 0; i < applicants.length; i++) {
  const a = applicants[i]; let age = null;
  if (!newborn) {
   if (a.dob) { if (!input.applicationDate || !parts(input.applicationDate)) return { status: 'incomplete', reason: 'application_date', applicant: i }; age = completedAge(a.dob, input.applicationDate); }
   else if (typeof a.age === 'number' && Number.isInteger(a.age) && a.age >= 0 && a.age < 130) age = a.age;
   if (age === null) return { status: 'incomplete', reason: 'age', applicant: i };
  }
  if (!renewal && !newborn && a.location !== 'inside' && a.location !== 'outside') return { status: 'incomplete', reason: 'location', applicant: i };
  const adult = age !== null && age >= 18;
  if (adult && a.medical !== 'normal' && a.medical !== 'vip') return { status: 'incomplete', reason: 'medical', applicant: i };
  const codes = [];
  if (!renewal && !newborn) { codes.push('entry_permit'); if (a.location === 'inside') codes.push('change_status'); }
  if (adult) codes.push(a.medical === 'vip' ? 'medical_vip' : 'medical_normal');
  const attest = newborn ? a.birthAttestation !== false : null;
  if (attest) codes.push('birth_attestation');
  codes.push('emirates_id', 'issue_residence');
  if (!renewal && price.fees.indexOf('property_valuation') >= 0) codes.push('property_valuation');
  const lines = [];
  for (const code of codes) { if (price.fees.indexOf(code) < 0) continue; const f = need(code); if (f === null) return { status: 'quote', reason: 'missing_rate' }; lines.push({ code, fils: f }); }
  let depositFils = 0;
  if (hasDeposit && input.depositRequired) { const d = need('dependent_deposit'); if (d === null) return { status: 'quote', reason: 'missing_rate' }; depositFils = d; }
  out.push({ age, ageBand: newborn ? 'newborn' : adult ? '18_plus' : 'under_18', location: renewal ? 'not_applicable' : newborn ? 'inside' : a.location, medical: adult ? a.medical : 'not_required', birthAttestation: attest, lines, subtotalFils: lines.reduce((s, l) => s + l.fils, 0), depositFils });
 }
 let sponsorFileFils = 0;
 const sponsorFileCharged = hasSponsorFile && input.sponsorFileRequired === true;
 if (sponsorFileCharged) { const f = need('sponsor_file'); if (f === null) return { status: 'quote', reason: 'missing_rate' }; sponsorFileFils = f; }
 if (newborn && input.sponsorFileRequired) flags.push('newborn_file_review');
 if (newborn) flags.push('newborn_biometrics');
 const depositFils = out.reduce((s, a) => s + a.depositFils, 0);
 if (depositFils > 0) { flags.push('deposit_refund'); if (renewal) flags.push('renewal_deposit'); }
 if (cat.applicant === 'principal') flags.push('principal_eligibility');
 if (!renewal && price.fees.indexOf('property_valuation') >= 0) flags.push('valuation');
 const governmentFils = out.reduce((s, a) => s + a.subtotalFils, 0) + sponsorFileFils;
 return { status: 'ok', emirate, category, priceCategory, application, applicants: out, sponsorFileFils, sponsorFileCharged, governmentFils, depositFils, knownBeforeQuotesFils: governmentFils + depositFils, flags };
}
function fromFils(rates, category, adult){
 const cat = CATEGORIES[category]; if (adult === undefined) adult = cat.applicant === 'principal';
 const emirate = cat.scope === 'all_except_dubai' ? 'sharjah' : cat.scope;
 const r = estimate(rates, { emirate, category, application: 'new', applicationDate: '2026-01-01', sponsorFileRequired: false, depositRequired: false, applicants: [cat.applicant === 'newborn' ? { location: 'inside' } : { age: adult ? 30 : 5, location: 'outside', medical: 'normal' }] });
 return r.status === 'ok' ? r.governmentFils : null;
}
return { CATEGORIES, EMIRATES, isCategory, isEmirate, feeKey, feeFils, aedFils, dubaiToday, completedAge, estimate, fromFils };
})();
// port of lib/calc/golden.ts (Dubai Golden Visa)
M.golden = (function(){
const c = T('golden-visa.json').dubaiCalculator;
const icons = { property: 'building2', company: 'bizcase', salary: 'badge', deposit: 'piggy', family: 'heart' };
const F = { dld: () => fee('goldenDldAdmin'), immigration: () => fee('goldenImmigration'), eid: () => fee('goldenEmiratesId'), file: () => fee('familyFileGolden'), med: vip => fee(vip ? 'medicalVip' : 'medicalStandard') };
function goldenFrom(route){ const base = F.immigration() + F.eid() + F.med(false); return route === 'property' ? base + F.dld() : base; }
const routeLabel = id => { const o = c.questions.route.options.find(o => o.id === id); return o ? o.label : ct.titles.goldenFallback; };
const model = {
 text: c, firstKey: 'route', firstIcon: id => icons[id] || 'badge', fromPrice: goldenFrom,
 fromSuffix: id => id === 'family' ? ct.fromSuffix.perAdult : '',
 start(i){ i = i || {}; const a = { adults: Number(i.adults || 0), children: Number(i.children || 0), route: i.route };
  if (i.route && i.route !== 'family' && i.adults !== undefined) a.family = a.adults + a.children > 0 ? 'yes' : 'no';
  if (i.medical) a.medical = i.medical; return a; },
 order(a){ const q = ['route']; if (a.route === 'family') q.push('hasFile', 'people'); else { q.push('family'); if (a.family === 'yes') q.push('people'); }
  if (a.route !== 'family' || a.adults > 0) q.push('medical'); return q; },
 isAnswered: (a, key) => key === 'people' ? a.adults + a.children > 0 : a[key] !== undefined,
 question(key, a){
  if (key === 'people') return a.route === 'family' ? { title: c.familyPeopleTitle, help: c.familyPeopleHelp, opts: [] } : { title: c.peopleTitle, help: c.peopleHelp, opts: [] };
  const q = c.questions[key]; if (!q) return { title: '', help: '', opts: [] };
  const opts = q.options.map(o => Object.assign({}, o));
  return { title: q.title, help: q.help, opts: key === 'medical' ? withMedicalFees(opts, fee('medicalStandard'), fee('medicalVip')) : opts };
 },
 people: ct.people.golden,
 choose(prev, key, id){ const next = Object.assign({}, prev, { [key]: id });
  if (key === 'route' && prev.route !== id) Object.assign(next, { family: undefined, hasFile: undefined, medical: undefined, adults: 0, children: 0 });
  if (key === 'family' && id === 'no') Object.assign(next, { adults: 0, children: 0 });
  return next; },
 estimate(a){
  if (model.order(a).some(k => !model.isAnswered(a, k))) return null;
  const vip = a.medical === 'vip';
  const med = { name: vip ? ct.lines.medicalVip : ct.lines.medicalStandard, amount: F.med(vip) };
  const main = a.route !== 'family';
  const withFamily = main ? a.family === 'yes' : true;
  const adults = withFamily ? a.adults : 0, children = withFamily ? a.children : 0;
  const groups = [];
  if (main) { const lines = []; if (a.route === 'property') lines.push({ name: ct.lines.dldHold, amount: F.dld() });
   lines.push({ name: ct.lines.immigrationVisa10, amount: F.immigration() }, med, { name: ct.lines.emiratesId10, amount: F.eid() });
   groups.push({ title: ct.groups.mainApplicant, lines, count: 1 }); }
  if ((main && withFamily) || (!main && a.hasFile === 'no')) groups.push({ title: ct.groups.familyFile, lines: [{ name: ct.lines.familyFileGolden, amount: F.file() }], count: 1 });
  const dependant = adult => [{ name: ct.lines.immigrationVisa10, amount: F.immigration() }].concat(adult ? [med] : [], [{ name: ct.lines.emiratesId10, amount: F.eid() }]);
  if (adults > 0) groups.push({ title: ct.groups.adultFamily, lines: dependant(true), count: adults });
  if (children > 0) groups.push({ title: ct.groups.child, lines: dependant(false), count: children });
  const who = whoText(adults, children);
  const summary = [fillText(ct.summary.route, { label: routeLabel(a.route) })];
  if (main) summary.push(withFamily ? fillText(ct.summary.withFamily, { who }) : ct.summary.alone); else summary.push(fillText(ct.summary.joining, { who }));
  summary.push(fillText(ct.summary.medical, { label: vip ? ct.summary.medicalVip : ct.summary.medicalStandard }));
  const notes = [];
  if (a.route === 'property') notes.push(c.notes.property);
  if (groups.some(g => g.title === ct.groups.familyFile)) notes.push(c.notes.familyFile);
  if (children > 0) notes.push(c.notes.children);
  notes.push(c.notes.general);
  return { title: fillText(ct.titles.golden, { route: routeLabel(a.route).toLowerCase() }), summary, groups, total: sumGroups(groups), amerTotal: null, notes };
 },
 notIncluded: () => c.notIncluded,
 messages: ct.messages.golden
};
model.goldenFrom = goldenFrom;
return model;
})();
// port of lib/calc/newborn.ts
M.newborn = (function(){
const c = T('newborn-visa.json').dubaiCalculator;
const icons = { employee: 'briefcase', investor: 'trend', golden: 'crown' };
const ORDER = ['sponsor', 'nbEnglish'];
const feeEstimate = (sponsor, english) => M.familyFees.estimate({ relative: 'newborn', sponsor, nbEnglish: english ? 'yes' : 'no', adults: 0, children: 0 });
const newbornTotal = (sponsor, english) => { const e = feeEstimate(sponsor, !!english); return e ? e.total : 0; };
M.newbornTotal = newbornTotal;
const isSponsor = v => v === 'employee' || v === 'investor' || v === 'golden';
const sponsorLabel = id => { const o = c.questions.sponsor.options.find(o => o.id === id); return o ? o.label : id; };
const model = {
 text: c, firstKey: 'sponsor', firstIcon: id => icons[id] || 'briefcase',
 fromPrice: id => isSponsor(id) ? newbornTotal(id) : 0,
 start: i => ({ adults: 0, children: 0, sponsor: i && isSponsor(i.sponsor) ? i.sponsor : undefined }),
 order: () => ORDER, isAnswered: (a, key) => a[key] !== undefined,
 question(key){ const q = c.questions[key]; if (!q) return { title: c.peopleTitle, help: c.peopleHelp, opts: [] }; return { title: q.title, help: q.help, opts: q.options.map(o => Object.assign({}, o)) }; },
 people: { adults: '', children: '' },
 choose: (prev, key, id) => Object.assign({}, prev, { [key]: id }),
 estimate(a){
  if (!isSponsor(a.sponsor) || a.nbEnglish === undefined) return null;
  const english = a.nbEnglish === 'yes'; const est = feeEstimate(a.sponsor, english); if (!est) return null;
  const notes = [c.notes.passport, c.notes.deadline]; if (a.sponsor === 'golden') notes.push(c.notes.golden); notes.push(c.notes.general);
  return Object.assign({}, est, { title: c.resultTitle, summary: [fillText(ct.summary.sponsor, { label: sponsorLabel(a.sponsor) }), english ? c.summaryEnglish : c.summaryArabic], notes });
 },
 notIncluded: () => c.notIncluded,
 messages: ct.messages.newborn
};
return model;
})();
M.dubai = { family: M.family, golden: M.golden, newborn: M.newborn };

// port of lib/calc/medical.ts
M.medical = (function(){
const c = T('medical-fitness-test.json').calculator;
const medicalFee = (vip, amer) => fee('medical' + (vip ? 'Vip' : 'Standard') + (amer ? 'Amer' : ''));
const label = (key, id) => { const o = c.questions[key].options.find(o => o.id === id); return o ? o.label : ''; };
const fill = (t, v) => t.replace(/\{(\w+)\}/g, (_, k) => v[k] != null ? v[k] : '');
const ORDER = ['speed', 'channel', 'people'];
const model = {
 text: c, firstKey: 'speed', firstIcon: id => id === 'vip' ? 'zap' : 'steth',
 fromPrice: id => medicalFee(id === 'vip'), fromSuffix: () => ct.fromSuffix.perAdult,
 start: i => { i = i || {}; return { adults: Number(i.adults || 0), children: Number(i.children || 0), speed: i.speed === 'vip' || i.speed === 'standard' ? i.speed : undefined, channel: i.channel === 'amer' || i.channel === 'online' ? i.channel : undefined }; },
 order: () => ORDER,
 isAnswered: (a, key) => key === 'people' ? a.adults + a.children > 0 : a[key] !== undefined,
 question(key){ if (key === 'people') return { title: c.peopleTitle, help: c.peopleHelp, opts: [] }; const q = c.questions[key]; if (!q) return { title: '', help: '', opts: [] }; return { title: q.title, help: q.help, opts: q.options.map(o => Object.assign({}, o)) }; },
 people: { adults: c.peopleAdults, children: c.peopleChildren },
 choose: (prev, key, id) => Object.assign({}, prev, { [key]: id }),
 estimate(a){
  if (ORDER.some(k => !model.isAnswered(a, k))) return null;
  const vip = a.speed === 'vip', amer = a.channel === 'amer';
  const line = { name: vip ? c.lineVip : c.lineStandard, amount: medicalFee(vip, amer), amer: medicalFee(vip, true) };
  const groups = [];
  if (a.adults > 0) groups.push({ title: c.adultGroup, lines: [line], count: a.adults });
  if (a.children > 0) groups.push({ title: c.childGroup, lines: [{ name: c.childLine, amount: 0 }], count: a.children });
  const total = medicalFee(vip, amer) * a.adults;
  const people = whoText(a.adults, a.children);
  const notes = [c.notes.dubai, c.notes.validity]; if (a.children > 0) notes.unshift(c.notes.children); notes.push(c.notes.general);
  return { title: c.resultTitle, summary: [fill(c.summarySpeed, { speed: label('speed', a.speed) }), fill(c.summaryChannel, { channel: label('channel', a.channel) }), fill(c.summaryPeople, { people })], groups, total, amerTotal: amer || a.adults === 0 ? null : medicalFee(vip, true) * a.adults, notes };
 },
 notIncluded: () => c.notIncluded,
 messages: ct.messages.medical
};
return model;
})();
// port of lib/calc/residency-pages.ts
M.resPages = (function(){
const R = M.res;
const rates = FEES_FLAT;
const runEstimate = input => R.estimate(rates, input);
const relativePreset = r => r === 'spouse' || r === 'child' ? { cards: 1 } : r === 'parents' ? { cards: 2 } : r === 'newborn' ? { newborn: true } : {};
const appPreset = app => app === 'renew' || app === 'renewal' ? 'renewal' : app === 'new' ? 'new' : undefined;
const configs = {
 family: { text: T('family-visa.json').calculator, dubai: 'family', routes: [
  { id: 'employment', icon: 'briefcase', category: 'family_employment', newborn: 'newborn_employment', dubai: { sponsor: 'employee' } },
  { id: 'freezone', icon: 'trend', category: 'family_freezone_investor', newborn: 'newborn_freezone_investor', dubai: { sponsor: 'investor' } } ],
  preset: i => Object.assign(relativePreset(i && i.relative), { app: appPreset(i && i.app) }) },
 golden: { text: T('golden-visa.json').calculator, dubai: 'golden', routes: [
  { id: 'family', icon: 'heart', category: 'family_golden', dubai: { route: 'family' } },
  { id: 'property', icon: 'building2', category: null, dubai: { route: 'property' }, dubaiOnly: true },
  { id: 'rak', icon: 'building', category: 'rak_property_golden' },
  { id: 'abudhabi', icon: 'landmark', category: 'ad_property_golden' },
  { id: 'company', icon: 'bizcase', category: null, dubai: { route: 'company' }, dubaiOnly: true },
  { id: 'salary', icon: 'badge', category: null, dubai: { route: 'salary' }, dubaiOnly: true },
  { id: 'deposit', icon: 'piggy', category: null, dubai: { route: 'deposit' }, dubaiOnly: true } ],
  preset: i => { const r = i && i.route; return { route: ['family','rak','abudhabi','company','salary','deposit'].indexOf(r) >= 0 ? r : undefined }; } },
 rakgolden: { text: T('rak-golden-visa.json').calculator, routes: [
  { id: 'principal', icon: 'crown', category: 'rak_property_golden' },
  { id: 'family', icon: 'heart', category: 'family_golden' } ],
  preset: i => ({ route: i && (i.route === 'property' || i.route === 'principal') ? 'principal' : i && i.route === 'family' ? 'family' : undefined }) },
 adgolden: { text: T('abu-dhabi-golden-visa.json').calculator, routes: [
  { id: 'principal', icon: 'building', category: 'ad_property_golden' },
  { id: 'family', icon: 'heart', category: 'family_golden' } ],
  preset: i => ({ route: i && (i.route === 'principal' || i.route === 'family') ? i.route : undefined }) },
 newborn: { text: T('newborn-visa.json').calculator, dubai: 'newborn', routes: [
  { id: 'employee', icon: 'briefcase', category: 'newborn_employment', dubai: { sponsor: 'employee' } },
  { id: 'investor', icon: 'trend', category: 'newborn_freezone_investor', dubai: { sponsor: 'investor' } },
  { id: 'golden', icon: 'crown', category: 'newborn_golden', dubai: { sponsor: 'golden' } } ],
  preset: i => ({ route: i && (i.sponsor || i.route) }) },
 familygolden: { text: T('residency-calculator.json').familyGolden, dubai: 'golden', routes: [
  { id: 'family', icon: 'badge', category: 'family_golden', dubai: { route: 'family' } } ],
  preset: () => ({ route: 'family' }) }
};
const routeCategory = (r, newborn) => !r ? null : newborn && r.newborn ? r.newborn : r.category;
const aedOf = f => f === null ? null : f / 100;
const fromAed = (category, adult) => aedOf(R.fromFils(rates, category, adult));
const familyFrom = { spouse: fromAed('family_employment', true) || 0, child: fromAed('family_employment', false) || 0, parents: 2 * (fromAed('family_employment', true) || 0), newborn: fromAed('newborn_employment') || 0 };
function dubaiFromAed(model, detail){
 const m = M.dubai[model];
 if (model === 'family') { const rel = detail.relative; if (rel) return m.fromPrice(rel); const d = M.familyFees.fromPrices; return Math.min(d.spouse, d.child, d.parents); }
 if (model === 'golden') return detail.route ? m.fromPrice(detail.route) : null;
 return detail.sponsor ? M.newbornTotal(detail.sponsor) : null;
}
function goldenRouteFrom(route){
 if (route === 'family') return fromAed('family_golden', true);
 if (route === 'property') { const v = [fromAed('rak_property_golden'), fromAed('ad_property_golden')].filter(n => n !== null); return v.length ? Math.min.apply(null, v) : null; }
 return null;
}
const rateAed = (category, code) => aedOf(R.feeFils(rates, category, code));
const aedAmount = a => R.aedFils(Math.round(a * 100));
return { rates, runEstimate, configs, routeCategory, fromAed, familyFrom, dubaiFromAed, goldenRouteFrom, rateAed, aedAmount };
})();
// port of lib/calc/property.ts
M.property = (function(){
const c = T('property-visa.json').calculator;
const icons = { golden: 'landmark', retirement: 'clock', investor: 'trend', dependent: 'hand' };
const med = vip => ({ name: vip ? ct.lines.medicalVip : ct.lines.medicalStandard, amount: fee(vip ? 'medicalVip' : 'medicalStandard') });
function mainLines(visa, o){ o = o || {}; const m = med(!!o.vip);
 if (visa === 'golden') return [{ name: ct.lines.dldHold, amount: fee('goldenDldAdmin') }, { name: ct.lines.immigrationVisa10, amount: fee('goldenImmigration') }, m, { name: ct.lines.emiratesId10, amount: fee('goldenEmiratesId') }];
 if (visa === 'retirement') return [{ name: ct.lines.dldHold, amount: fee('retirementDldAdmin') }, { name: ct.lines.immigrationFees5, amount: fee('retirementImmigration') }, m, { name: ct.lines.emiratesId5, amount: fee('retirementEmiratesId') }];
 const l = [{ name: ct.lines.pcc, amount: fee('investorPcc') }, { name: ct.lines.dldBlock, amount: fee('investorDldBlock') }, { name: ct.lines.dldLicence, amount: fee('investorDldLicence') }, { name: ct.lines.establishmentCard, amount: fee('investorEstablishmentCard') }, { name: ct.lines.entryPermit, amount: fee('investorMainEntryPermit') }];
 if (o.inside !== false) l.push({ name: ct.lines.changeOfStatus, amount: fee('investorChangeStatus') });
 l.push(m, { name: ct.lines.visaStamping, amount: fee('investorMainStamping') }, { name: ct.lines.emiratesId2, amount: fee('investorEmiratesId') });
 return l; }
function dependentLines(holder, adult, o){ o = o || {}; const m = adult ? [med(!!o.vip)] : [];
 if (holder === 'golden') return [{ name: ct.lines.immigrationVisa10, amount: fee('goldenImmigration') }].concat(m, [{ name: ct.lines.emiratesId10, amount: fee('goldenEmiratesId') }]);
 if (holder === 'retirement') return [{ name: ct.lines.immigrationFees5, amount: fee('retirementImmigration') }].concat(m, [{ name: ct.lines.emiratesId5, amount: fee('retirementEmiratesId') }]);
 const inside = o.inside !== false;
 return [inside ? { name: ct.lines.entryInside, amount: fee('investorEntryInside') } : { name: ct.lines.entryOutside, amount: fee('investorEntryOutside') }].concat(inside ? [{ name: ct.lines.changeOfStatus, amount: fee('investorChangeStatus') }] : [], m, [{ name: ct.lines.visaStamping, amount: fee('investorStamping') }, { name: ct.lines.emiratesId2, amount: fee('investorEmiratesId') }]); }
const total = l => l.reduce((s, x) => s + x.amount, 0);
const familyFile = h => h === 'golden' ? { name: ct.lines.familyFileGolden, amount: fee('familyFileGolden') } : { name: ct.lines.familyFile, amount: fee('familyFile') };
function propertyFrom(id){ if (id === 'dependent') return Math.min.apply(null, ['golden','retirement','investor'].map(h => total(dependentLines(h, true, { inside: false })))); return total(mainLines(id, { inside: false })); }
const visaLabel = id => { const o = c.questions.visa.options.find(o => o.id === id); return o ? o.label : ct.titles.propertyFallback; };
const isVisa = v => v === 'golden' || v === 'retirement' || v === 'investor';
function order(a){ const q = ['visa'];
 if (a.visa === 'dependent') { q.push('holder', 'hasFile', 'people'); if (a.holder === 'investor') q.push('loc'); }
 else { if (a.visa === 'investor') q.push('loc'); q.push('family'); if (a.family === 'yes') q.push('people'); }
 if (a.visa !== 'dependent' || a.adults > 0) q.push('medical'); return q; }
const isAnswered = (a, key) => key === 'people' ? a.adults + a.children > 0 : a[key] !== undefined;
const model = {
 text: c, firstKey: 'visa', firstIcon: id => icons[id] || 'landmark', fromPrice: propertyFrom,
 fromSuffix: id => id === 'dependent' ? ct.fromSuffix.perAdult : '',
 start: i => ({ adults: 0, children: 0, visa: i && i.visa }), order, isAnswered,
 question(key, a){
  if (key === 'people') return a.visa === 'dependent' ? { title: c.dependentPeopleTitle, help: c.dependentPeopleHelp, opts: [] } : { title: c.peopleTitle, help: c.peopleHelp, opts: [] };
  const q = c.questions[key]; if (!q) return { title: '', help: '', opts: [] };
  const opts = q.options.map(o => Object.assign({}, o));
  return { title: q.title, help: q.help, opts: key === 'medical' ? withMedicalFees(opts, fee('medicalStandard'), fee('medicalVip')) : opts };
 },
 people: ct.people.dependants,
 choose(prev, key, id){ const next = Object.assign({}, prev, { [key]: id });
  if (key === 'visa' && prev.visa !== id) Object.assign(next, { holder: undefined, hasFile: undefined, loc: undefined, family: undefined, medical: undefined, adults: 0, children: 0 });
  if (key === 'holder' && id !== 'investor') next.loc = undefined;
  if (key === 'family' && id === 'no') Object.assign(next, { adults: 0, children: 0 });
  return next; },
 estimate(a){
  if (order(a).some(k => !isAnswered(a, k))) return null;
  const vip = a.medical === 'vip', inside = a.loc !== 'outside', main = a.visa !== 'dependent';
  const holder = main ? a.visa : a.holder; if (!isVisa(holder)) return null;
  const withFamily = main ? a.family === 'yes' : true;
  const adults = withFamily ? a.adults : 0, children = withFamily ? a.children : 0;
  const groups = [];
  if (main) groups.push({ title: ct.groups.propertyOwner, lines: mainLines(holder, { vip, inside }), count: 1 });
  if ((main && withFamily) || (!main && a.hasFile === 'no')) groups.push({ title: ct.groups.familyFile, lines: [familyFile(holder)], count: 1 });
  if (adults > 0) groups.push({ title: ct.groups.adultFamily, lines: dependentLines(holder, true, { vip, inside }), count: adults });
  if (children > 0) groups.push({ title: ct.groups.child, lines: dependentLines(holder, false, { inside }), count: children });
  const who = whoText(adults, children);
  const summary = [fillText(ct.summary.visa, { label: visaLabel(holder) })];
  summary.push(main ? (withFamily ? fillText(ct.summary.withFamily, { who }) : ct.summary.alone) : fillText(ct.summary.joining, { who }));
  if (holder === 'investor') summary.push(inside ? ct.summary.inside : ct.summary.outside);
  summary.push(fillText(ct.summary.medical, { label: vip ? ct.summary.medicalVip : ct.summary.medicalStandard }));
  const notes = [c.notes[holder]];
  if (holder === 'investor' && inside) notes.push(c.notes.inside);
  if (groups.some(g => g.title === ct.groups.familyFile)) notes.push(c.notes.familyFile);
  notes.push(c.notes.general);
  return { title: main ? visaLabel(holder) : fillText(ct.titles.propertyFamily, { visa: visaLabel(holder) }), summary, groups, total: sumGroups(groups), amerTotal: null, notes };
 },
 notIncluded: () => c.notIncluded,
 messages: ct.messages.property
};
return model;
})();
// port of lib/calc/investor.ts
M.investor = (function(){
const c = T('investor-visa.json').calculator, L = c.lines;
const icons = { partner: 'bizcase', family: 'hand' };
const med = vip => vip ? { name: L.medicalVip, amount: fee('medicalVip') } : { name: L.medicalStandard, amount: fee('medicalStandard') };
function partnerLines(o){ o = o || {}; const l = [];
 if (o.newCompany) l.push({ name: L.establishmentCard, amount: fee('investorEstablishmentCard') });
 l.push({ name: L.entryPermit, amount: fee('investorMainEntryPermit') });
 if (o.inside) l.push({ name: L.changeStatus, amount: fee('investorChangeStatus') });
 l.push(med(!!o.vip), { name: L.stamping, amount: fee('investorMainStamping') }, { name: L.emiratesId, amount: fee('investorEmiratesId') });
 return l; }
function memberLines(adult, o){ o = o || {};
 return [o.inside ? { name: L.entryInside, amount: fee('investorEntryInside') } : { name: L.entryOutside, amount: fee('investorEntryOutside') }].concat(o.inside ? [{ name: L.changeStatus, amount: fee('investorChangeStatus') }] : [], adult ? [med(!!o.vip)] : [], [{ name: L.familyStamping, amount: fee('investorStamping') }, { name: L.emiratesId, amount: fee('investorEmiratesId') }]); }
const lineTotal = l => l.reduce((s, x) => s + x.amount, 0);
const investorFrom = id => id === 'family' ? lineTotal(memberLines(true)) : lineTotal(partnerLines());
const visaLabel = id => { const o = c.questions.visa.options.find(o => o.id === id); return o ? o.label : ct.titles.investorFallback; };
function order(a){ const q = ['visa'];
 if (a.visa === 'family') q.push('hasFile', 'people', 'loc'); else { q.push('card', 'loc', 'family'); if (a.family === 'yes') q.push('people'); }
 if (a.visa !== 'family' || a.adults > 0) q.push('medical'); return q; }
const isAnswered = (a, key) => key === 'people' ? a.adults + a.children > 0 : a[key] !== undefined;
return {
 text: c, firstKey: 'visa', firstIcon: id => icons[id] || 'bizcase', fromPrice: investorFrom,
 fromSuffix: id => id === 'family' ? ct.fromSuffix.perAdult : '',
 start: i => ({ adults: 0, children: 0, visa: i && i.visa }), order, isAnswered,
 question(key, a){
  if (key === 'people') return a.visa === 'family' ? { title: c.dependentPeopleTitle, help: c.dependentPeopleHelp, opts: [] } : { title: c.peopleTitle, help: c.peopleHelp, opts: [] };
  const q = c.questions[key]; if (!q) return { title: '', help: '', opts: [] };
  const opts = q.options.map(o => Object.assign({}, o));
  return { title: q.title, help: q.help, opts: key === 'medical' ? withMedicalFees(opts, fee('medicalStandard'), fee('medicalVip')) : opts };
 },
 people: ct.people.dependants,
 choose(prev, key, id){ const next = Object.assign({}, prev, { [key]: id });
  if (key === 'visa' && prev.visa !== id) Object.assign(next, { card: undefined, hasFile: undefined, loc: undefined, family: undefined, medical: undefined, adults: 0, children: 0 });
  if (key === 'family' && id === 'no') Object.assign(next, { adults: 0, children: 0 });
  return next; },
 estimate(a){
  if (order(a).some(k => !isAnswered(a, k))) return null;
  const vip = a.medical === 'vip', inside = a.loc === 'inside', main = a.visa !== 'family', newCompany = main && a.card === 'no';
  const withFamily = main ? a.family === 'yes' : true, adults = withFamily ? a.adults : 0, children = withFamily ? a.children : 0;
  const groups = [];
  if (main) groups.push({ title: c.groups.partner, lines: partnerLines({ vip, inside, newCompany }), count: 1 });
  const hasFamilyFile = (main && withFamily) || (!main && a.hasFile === 'no');
  if (hasFamilyFile) groups.push({ title: c.groups.familyFile, lines: [{ name: L.familyFile, amount: fee('familyFile') }], count: 1 });
  if (adults > 0) groups.push({ title: c.groups.adult, lines: memberLines(true, { vip, inside }), count: adults });
  if (children > 0) groups.push({ title: c.groups.child, lines: memberLines(false, { inside }), count: children });
  const who = whoText(adults, children);
  const summary = [fillText(ct.summary.visa, { label: visaLabel(a.visa) })];
  if (main) { summary.push(newCompany ? ct.summary.newCompany : ct.summary.companyCard); summary.push(withFamily ? fillText(ct.summary.withFamily, { who }) : ct.summary.alone); }
  else summary.push(fillText(ct.summary.joining, { who }));
  summary.push(inside ? ct.summary.inside : ct.summary.outside);
  if (main || adults > 0) summary.push(fillText(ct.summary.medical, { label: vip ? ct.summary.medicalVip : ct.summary.medicalStandard }));
  const notes = [];
  if (main) notes.push(c.notes.partner); if (newCompany) notes.push(c.notes.card); if (inside) notes.push(c.notes.inside);
  if (hasFamilyFile) notes.push(c.notes.familyFile);
  if (adults + children > 0) notes.push(c.notes.deposit.replace('{deposit}', aed(fee('investorDeposit'))));
  notes.push(c.notes.general);
  return { title: main ? c.resultTitles.partner : c.resultTitles.family, summary, groups, total: sumGroups(groups), amerTotal: null, notes };
 },
 notIncluded: () => c.notIncluded,
 messages: ct.messages.investor
};
})();
// port of lib/calc/maid.ts
M.maid = (function(){
const c = T('maid-visa.json').calculator;
const icons = { tadbeer: 'building2', direct: 'hand' };
const fillFees = text => text.replace(/\{(\w+)\}/g, (_, k) => aed(fee(k)));
function maidGroups(route, vip){
 if (route === 'tadbeer') return [{ title: c.groups.tadbeer, lines: [{ name: c.lines.tadbeerPackage, amount: fee('maidTadbeerPackage') }], count: 1 }];
 const lines = [{ name: c.lines.directSponsorship, amount: fee('maidDirectSponsorship') }, vip ? { name: c.lines.medicalVip, amount: fee('medicalVip') } : { name: c.lines.medicalStandard, amount: fee('medicalStandard') }, { name: c.lines.insurance, amount: fee('maidInsuranceYear') * 2 }];
 return [{ title: c.groups.direct, lines, count: 1 }, { title: c.groups.deposit, lines: [{ name: c.lines.deposit, amount: fee('maidDeposit') }], count: 1 }];
}
const maidFrom = route => sumGroups(maidGroups(route === 'direct' ? 'direct' : 'tadbeer'));
const isRoute = v => v === 'tadbeer' || v === 'direct';
const label = (key, id) => { const o = c.questions[key].options.find(o => o.id === id); return o ? o.label : ''; };
const order = a => { const q = ['route', 'loc']; if (a.route === 'direct') q.push('medical'); return q; };
const isAnswered = (a, key) => a[key] !== undefined;
return {
 text: c, firstKey: 'route', firstIcon: id => icons[id] || 'hand', fromPrice: maidFrom,
 fromSuffix: id => id === 'direct' ? c.directSuffix : '',
 start: i => ({ adults: 0, children: 0, route: i && isRoute(i.route) ? i.route : undefined, loc: i && i.loc }), order, isAnswered,
 question(key){ if (key === 'people') return { title: c.peopleTitle, help: c.peopleHelp, opts: [] };
  const q = c.questions[key]; if (!q) return { title: '', help: '', opts: [] };
  const opts = q.options.map(o => Object.assign({}, o));
  return { title: q.title, help: q.help, opts: key === 'medical' ? withMedicalFees(opts, fee('medicalStandard'), fee('medicalVip')) : opts }; },
 people: { adults: '', children: '' },
 choose(prev, key, id){ const next = Object.assign({}, prev, { [key]: id }); if (key === 'route' && id !== 'direct') next.medical = undefined; return next; },
 estimate(a){
  if (order(a).some(k => !isAnswered(a, k)) || !isRoute(a.route)) return null;
  const vip = a.medical === 'vip', groups = maidGroups(a.route, vip), inside = a.loc === 'inside';
  const summary = [c.summary.route + ': ' + label('route', a.route), inside ? c.summary.inside : c.summary.outside];
  if (a.route === 'direct') summary.push(c.summary.medical + ': ' + label('medical', a.medical));
  const notes = [c.notes[a.route]];
  if (a.route === 'direct') notes.push(c.notes.insurance, c.notes.deposit);
  notes.push(inside ? c.notes.inside : c.notes.outside, c.notes.general);
  return { title: c.resultTitles[a.route], summary, groups, total: sumGroups(groups), amerTotal: null, notes: notes.map(fillFees) };
 },
 notIncluded: () => c.notIncluded,
 messages: ct.messages.maid
};
})();

// port of lib/calc/iloe.ts
M.iloe = (function(){
const c = T('iloe-insurance.json').calculator;
const KEYS = ['cat', 'period', 'years', 'fine'];
const iloeMonthly = cat => fee(cat === 'b' ? 'iloeCatBMonthly' : 'iloeCatAMonthly');
const vatRate = () => fee('iloeVatPercent');
const round2 = n => Math.round(n * 100) / 100;
const withVat = n => round2(n * (1 + vatRate() / 100));
const label = (key, id) => { const o = c.questions[key].options.find(o => o.id === id); return o ? o.label : ''; };
function iloeGroups(a){
 const months = a.years * 12, monthly = iloeMonthly(a.cat), premium = monthly * months;
 const lines = [{ name: fillText(c.lines.premium, { cat: a.cat.toUpperCase(), months, monthly: aed(monthly) }), amount: premium }, { name: fillText(c.lines.vat, { rate: vatRate() }), amount: round2(premium * vatRate() / 100) }];
 const groups = [{ title: c.groups.premium, lines, count: 1 }];
 const fines = [];
 if (a.fine === 'late' || a.fine === 'both') fines.push({ name: c.lines.late, amount: fee('iloeFineNoSubscription') });
 if (a.fine === 'arrears' || a.fine === 'both') fines.push({ name: c.lines.arrears, amount: fee('iloeFineArrears') });
 if (fines.length) groups.push({ title: c.groups.fines, lines: fines, count: 1 });
 return groups;
}
const order = () => KEYS.slice();
const isAnswered = (a, key) => a[key] !== undefined;
return {
 text: c, firstKey: 'cat', firstIcon: id => id === 'b' ? 'shieldplus' : 'shield', fromPrice: id => iloeMonthly(id),
 fromSuffix: () => ct.fromSuffix.perMonthVat,
 start: i => ({ adults: 0, children: 0, cat: i && i.cat }), order, isAnswered,
 question(key){ const q = c.questions[key]; if (!q) return { title: '', help: '', opts: [] };
  const opts = q.options.map(o => Object.assign({}, o));
  if (key === 'fine') return { title: q.title, help: q.help, opts: opts.map(o => { const amt = o.id === 'late' ? fee('iloeFineNoSubscription') : o.id === 'arrears' ? fee('iloeFineArrears') : o.id === 'both' ? fee('iloeFineNoSubscription') + fee('iloeFineArrears') : 0; return amt ? Object.assign({}, o, { note: aed(amt) + ' · ' + (o.note || '') }) : o; }) };
  return { title: q.title, help: q.help, opts }; },
 people: { adults: '', children: '' },
 choose: (prev, key, id) => Object.assign({}, prev, { [key]: id }),
 estimate(a){
  if (order().some(k => !isAnswered(a, k))) return null;
  const cat = a.cat === 'b' ? 'b' : 'a', years = Number(a.years) || 1, per = Number(a.period) || 12;
  const groups = iloeGroups({ cat, years, fine: String(a.fine) });
  const notes = [c.notes[cat]]; if (a.fine !== 'none') notes.push(c.notes.fines); notes.push(c.notes.general);
  return { title: fillText(ct.titles.iloe, { label: label('cat', cat) }), summary: [fillText(c.summary.cat, { cat: cat.toUpperCase() }), fillText(c.summary.period, { period: label('period', a.period).toLowerCase() }), fillText(c.summary.years, { years: label('years', a.years) }), fillText(c.summary.instalment, { amount: aed(withVat(iloeMonthly(cat) * per)) })], groups, total: round2(sumGroups(groups)), amerTotal: null, notes };
 },
 notIncluded: () => c.notIncluded,
 messages: ct.messages.iloe
};
})();
// port of lib/calc/employment.ts
M.employment = (function(){
const c = T('employment-visa.json').calculator, L = c.lines;
const icons = { newVisa: 'userplus', renewal: 'redo', permit: 'badge', parttime: 'clock3', cancel: 'userminus' };
const offerKey = { unskilled: 'employmentOfferUnskilled', ug: 'employmentOfferGraduate', pg: 'employmentOfferPostgrad', phd: 'employmentOfferPhd' };
const labourKey = { cat1: 'employmentLabourCat1', cat2: 'employmentLabourCat2', cat3: 'employmentLabourCat3' };
const renewalKey = (cat, skill) => 'employmentRenewal' + (cat === 'cat3' ? 'Cat3' : 'Cat2') + (skill === 'unskilled' ? 'Unskilled' : 'Skilled');
const optionFee = { education: id => fee(offerKey[id] || ''), category: id => fee(labourKey[id] || ''), salary: id => fee(id === 'high' ? 'employmentIloeHigh' : 'employmentIloeLow'), where: id => fee(id === 'outside' ? 'employmentCancelOutside' : 'employmentCancelInside') };
const round = n => Math.round(n * 100) / 100;
const isService = v => ['newVisa', 'renewal', 'permit', 'parttime', 'cancel'].indexOf(v) >= 0;
const medicalLine = a => a.medical === 'vip' ? { name: L.medicalVip, amount: fee('medicalVipAmer') } : { name: L.medicalStandard, amount: fee('medicalStandardAmer') };
const iloeLine = a => ({ name: L.iloe, amount: fee(a.salary === 'high' ? 'employmentIloeHigh' : 'employmentIloeLow') });
function groupsOf(a){
 const g = (title, lines) => ({ title, lines, count: 1 });
 switch (a.service) {
 case 'newVisa': { const inside = a.loc === 'inside';
  const imm = inside ? [{ name: L.entryInside, amount: fee('employmentEntryInside') }, { name: L.changeStatus, amount: fee('employmentChangeStatus') }] : [{ name: L.entryOutside, amount: fee('employmentEntryOutside') }];
  imm.push({ name: L.stamping, amount: fee('employmentStamping') });
  return [g(c.groups.labour, [{ name: L.offer, amount: fee(offerKey[String(a.education)] || 'employmentOfferUnskilled') }, { name: L.labourInsurance, amount: fee('employmentLabourInsurance') }, { name: L.labourFee, amount: fee(labourKey[String(a.category)] || 'employmentLabourCat1') }, { name: L.tawjeeh, amount: fee('employmentTawjeeh') }]), g(c.groups.immigration, imm), g(c.groups.health, [medicalLine(a), { name: L.emiratesId, amount: fee('employmentEmiratesId') }, iloeLine(a)])]; }
 case 'renewal':
  return [g(c.groups.labour, [{ name: L.renewalTyping, amount: fee('employmentRenewalTyping') }, { name: L.renewalPayment, amount: fee(renewalKey(a.renewCat, a.skill)) }, { name: L.labourInsurance, amount: fee('employmentLabourInsurance') }]), g(c.groups.immigration, [{ name: L.stamping, amount: fee('employmentStamping') }]), g(c.groups.health, [medicalLine(a), { name: L.emiratesId, amount: fee('employmentEmiratesId') }, iloeLine(a)])];
 case 'permit': case 'parttime': { const part = a.service === 'parttime';
  return [g(c.groups.labour, [part ? { name: L.partTimePermit, amount: fee('employmentPartTimePermit') } : { name: L.workPermit, amount: fee('employmentWorkPermit') }, { name: L.submission, amount: fee('employmentSubmission') }, { name: L.labourInsurance, amount: fee('employmentLabourInsurance') }, { name: L.labourFee, amount: fee(part ? 'employmentLabourPartTime' : 'employmentLabourWorkPermit') }])]; }
 case 'cancel':
  return [g(c.groups.labour, [{ name: L.labourCancel, amount: fee('employmentLabourCancel') }, { name: L.cancelSubmission, amount: fee('employmentCancelSubmission') }]), g(c.groups.immigration, [a.where === 'outside' ? { name: L.cancelOutside, amount: fee('employmentCancelOutside') } : { name: L.cancelInside, amount: fee('employmentCancelInside') }])];
 default: return [];
 }
}
const total = a => round(sumGroups(groupsOf(a)));
function from(service){ const lowest = { newVisa: { service, education: 'unskilled', category: 'cat1', loc: 'outside' }, renewal: { service, renewCat: 'cat2', skill: 'skilled' }, cancel: { service, where: 'inside' } }; return total(Object.assign({ adults: 0, children: 0 }, lowest[service] || { service })); }
function order(a){ switch (a.service) {
 case 'newVisa': return ['service', 'education', 'category', 'loc', 'medical', 'salary'];
 case 'renewal': return ['service', 'renewCat', 'skill', 'medical', 'salary'];
 case 'permit': return ['service', 'holder'];
 case 'cancel': return ['service', 'where'];
 default: return ['service']; } }
const isAnswered = (a, key) => a[key] !== undefined;
const label = (key, id) => { const q = c.questions[key]; const o = q && q.options.find(o => o.id === id); return o ? o.label : ''; };
const model = {
 text: c, firstKey: 'service', firstIcon: id => icons[id] || 'bizcase', fromPrice: from,
 start(i){ const a = { adults: 0, children: 0 }; if (i && isService(i.service)) { a.service = i.service; order(a).slice(1).forEach(k => { if (i[k] !== undefined) a[k] = i[k]; }); } return a; },
 order, isAnswered,
 question(key){ const q = c.questions[key]; if (!q) return { title: '', help: '', opts: [] }; const pr = optionFee[key];
  const opts = q.options.map(o => Object.assign({}, o, { note: pr ? aed(pr(o.id)) + ' · ' + o.note : o.note }));
  return { title: q.title, help: q.help, opts: key === 'medical' ? withMedicalFees(opts, fee('medicalStandardAmer'), fee('medicalVipAmer')) : opts }; },
 people: { adults: '', children: '' },
 choose(prev, key, id){ if (key === 'service' && prev.service !== id) return { adults: 0, children: 0, service: id }; return Object.assign({}, prev, { [key]: id }); },
 estimate(a){
  if (!isService(a.service) || order(a).some(k => !isAnswered(a, k))) return null;
  const s = c.summary, summary = [];
  if (a.service === 'newVisa') summary.push(s.education + ': ' + label('education', a.education), s.category + ': ' + label('category', a.category), a.loc === 'inside' ? s.inside : s.outside);
  if (a.service === 'renewal') summary.push(s.category + ': ' + label('renewCat', a.renewCat), s.skill + ': ' + label('skill', a.skill));
  if (a.service === 'newVisa' || a.service === 'renewal') summary.push(s.medical + ': ' + label('medical', a.medical), s.salary + ': ' + label('salary', a.salary));
  if (a.service === 'permit') summary.push(s.holder + ': ' + label('holder', a.holder));
  if (a.service === 'cancel') summary.push(a.where === 'outside' ? s.whereOutside : s.whereInside);
  const groups = groupsOf(a);
  return { title: c.resultTitles[a.service], summary, groups, total: round(sumGroups(groups)), amerTotal: null, notes: [c.notes[a.service], c.notes.general] };
 },
 notIncluded: () => c.notIncluded,
 messages: ct.messages.employment
};
return model;
})();

// port of lib/calc/emiratesid.ts
M.emiratesid = (function(){
const c = T('emirates-id.json').calculator;
const icons = { residence: 'parents', investor: 'trend', retirement: 'clock', golden: 'landmark' };
const cardKey = { residence: 'employeeEmiratesId', investor: 'investorEmiratesId', retirement: 'retirementEmiratesId', golden: 'goldenEmiratesId' };
const cardName = { residence: c.lines.card2, investor: c.lines.card2, retirement: c.lines.card5, golden: c.lines.card10 };
const bandDays = { ok: 0, d45: 45, d60: 60, d80: Infinity };
const isHolder = v => v in cardKey;
function lateFine(days){ const over = Math.max(0, days - fee('emiratesIdGraceDays')); return Math.min(fee('emiratesIdLateFineCap'), over * fee('emiratesIdLateFinePerDay')); }
const bandFine = band => lateFine(bandDays[String(band)] || 0);
function eidLines(a){ if (!isHolder(a.holder)) return []; const lines = [{ name: cardName[a.holder], amount: fee(cardKey[a.holder]) }]; if (a.service === 'renew' && bandFine(a.late) > 0) lines.push({ name: c.lines.fine, amount: bandFine(a.late) }); return lines; }
const cards = a => a.adults + a.children;
const order = a => !isHolder(a.holder) ? ['holder'] : a.service === 'renew' ? ['holder', 'service', 'late', 'people'] : ['holder', 'service', 'people'];
const isAnswered = (a, key) => key === 'people' ? cards(a) > 0 : a[key] !== undefined;
const label = (key, id) => { const o = c.questions[key].options.find(o => o.id === id); return o ? o.label : ''; };
return {
 text: c, firstKey: 'holder', firstIcon: id => icons[id] || 'badge', fromPrice: id => isHolder(id) ? fee(cardKey[id]) : 0,
 start(i){ const a = { adults: 1, children: 0 }; if (i && isHolder(i.holder)) { a.holder = i.holder; if (i.service === 'new' || i.service === 'renew') a.service = i.service; if (a.service === 'renew' && i.late && i.late in bandDays) a.late = i.late; } return a; },
 order, isAnswered,
 peopleConfirmed: () => false,
 question(key){ if (key === 'people') return { title: c.peopleTitle, help: c.peopleHelp, opts: [] };
  const q = c.questions[key]; if (!q) return { title: '', help: '', opts: [] };
  const opts = key === 'holder' ? q.options.map(o => Object.assign({}, o, { note: aed(fee(cardKey[o.id])) + ' · ' + o.note })) : q.options;
  return { title: q.title, help: q.help, opts }; },
 people: { adults: c.peopleAdults, children: c.peopleChildren },
 choose(prev, key, id){ if (key === 'holder' && prev.holder !== id) return { adults: prev.adults, children: prev.children, holder: id }; const next = Object.assign({}, prev, { [key]: id }); if (key === 'service' && id === 'new') delete next.late; return next; },
 estimate(a){
  if (!isHolder(a.holder) || order(a).some(k => !isAnswered(a, k))) return null;
  const n = cards(a), groups = [{ title: c.groupTitle, lines: eidLines(a), count: n }];
  const summary = [a.service === 'renew' ? c.summary.renew : c.summary.new, label('holder', a.holder), c.summary.cards.replace('{n}', String(n))];
  if (a.service === 'renew') summary.push(c.summary.late.replace('{label}', label('late', a.late)));
  const total = sumGroups(groups);
  const amerTotal = a.holder === 'residence' ? total + (fee('employeeEmiratesIdAmer') - fee('employeeEmiratesId')) * n : null;
  return { title: c.resultTitles[a.holder], summary, groups, total, amerTotal, notes: a.holder === 'residence' ? [c.notes.general, c.notes.amer] : [c.notes.general] };
 },
 notIncluded: () => c.notIncluded,
 messages: ct.messages.emiratesid
};
})();
// port of lib/calc/virtualwork.ts
M.virtualwork = (function(){
const c = T('virtual-work-visa.json').calculator;
const addFils = xs => xs.reduce((s, x) => s + Math.round(x * 100), 0) / 100;
function vwLines(route, loc, vip){
 if (route === 'gdrfa') { const l = [{ name: c.lines.entry, amount: fee(loc === 'inside' ? 'vwGdrfaEntryInside' : 'vwGdrfaEntryOutside') }];
  if (loc === 'inside') l.push({ name: c.lines.changeStatus, amount: fee('vwGdrfaChangeStatus') });
  l.push({ name: c.lines.medicalStandard, amount: fee('vwGdrfaMedical') }, { name: c.lines.emiratesId, amount: fee('vwGdrfaEmiratesId') }, { name: c.lines.residenceGdrfa, amount: fee('vwGdrfaResidence') });
  return l; }
 const l = [{ name: c.lines.entry, amount: fee('vwIcpEntry') }];
 if (loc === 'inside') l.push({ name: c.lines.changeStatus, amount: fee('vwIcpChangeStatus') });
 l.push(vip ? { name: c.lines.medicalVip, amount: fee('vwIcpMedicalVip') } : { name: c.lines.medicalNormal, amount: fee('vwIcpMedicalNormal') }, { name: c.lines.emiratesId, amount: fee('vwIcpEmiratesId') }, { name: c.lines.residenceIcp, amount: fee('vwIcpResidence') });
 return l;
}
const vwTotal = (route, loc, vip) => addFils(vwLines(route, loc, vip).map(l => l.amount));
const aed2 = n => Number.isInteger(n) ? aed(n) : fillText(ct.currency, { amount: n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) });
const isRoute = v => v === 'gdrfa' || v === 'icp', isLoc = v => v === 'outside' || v === 'inside';
const order = a => a.route === 'icp' ? ['route', 'emirate', 'loc', 'medical'] : ['route', 'loc'];
const isAnswered = (a, key) => a[key] !== undefined;
const emirateName = id => { const o = c.questions.emirate.options.find(o => o.id === id); return o ? o.label : ''; };
return {
 text: c, firstKey: 'route', firstIcon: id => id === 'icp' ? 'landmark' : 'building2',
 fromPrice: id => vwTotal(isRoute(id) ? id : 'gdrfa', 'outside'),
 start: i => ({ adults: 0, children: 0, route: i && isRoute(i.route) ? i.route : undefined, loc: i && isLoc(i.loc) ? i.loc : undefined }),
 order, isAnswered,
 question(key, a){ const q = c.questions[key]; if (!q) return { title: c.peopleTitle, help: c.peopleHelp, opts: [] };
  let opts = q.options.map(o => Object.assign({}, o));
  if (key === 'medical') opts = opts.map(o => Object.assign({}, o, { note: aed2(fee(o.id === 'vip' ? 'vwIcpMedicalVip' : 'vwIcpMedicalNormal')) + ' · ' + o.note }));
  if (key === 'loc' && isRoute(a.route)) opts = opts.map(o => isLoc(o.id) ? Object.assign({}, o, { note: aed2(vwTotal(a.route, o.id)) + ' · ' + o.note }) : o);
  return { title: q.title, help: q.help, opts }; },
 people: ct.people.virtualwork,
 choose(prev, key, id){ const next = Object.assign({}, prev, { [key]: id }); if (key === 'route' && id !== 'icp') { next.emirate = undefined; next.medical = undefined; } return next; },
 estimate(a){
  if (order(a).some(k => !isAnswered(a, k)) || !isRoute(a.route) || !isLoc(a.loc)) return null;
  const route = a.route, vip = route === 'icp' && a.medical === 'vip', lines = vwLines(route, a.loc, vip);
  const summary = [route === 'icp' ? c.summary.icp.replace('{emirate}', emirateName(a.emirate)) : c.summary.gdrfa, c.summary[a.loc]];
  if (route === 'icp') summary.push(c.summary.medical.replace('{type}', vip ? 'VIP' : 'normal'));
  return { title: c.resultTitle, summary, groups: [{ title: c.groups[route], lines, count: 1 }], total: addFils(lines.map(l => l.amount)), amerTotal: null, notes: [c.notes[a.loc], route === 'icp' ? c.notes.icpMedical : c.notes.gdrfaMedical, c.notes.general] };
 },
 notIncluded: a => a.route === 'icp' ? c.notIncludedIcp : c.notIncluded,
 messages: ct.messages.virtualwork
};
})();

// port of lib/calc/tawjeeh.ts
M.tawjeeh = (function(){
const c = T('tawjeeh-services.json').calculator;
const tawjeehFee = () => fee('employmentTawjeeh');
const ORDER = ['reason', 'format', 'workers'];
const valid = (key, v) => c.questions[key].options.some(o => o.id === v);
const label = (key, id) => { const o = c.questions[key].options.find(o => o.id === id); return o ? o.label : ''; };
const isAnswered = (a, key) => a[key] !== undefined;
return {
 text: c, firstKey: 'reason', firstIcon: id => id === 'transfer' ? 'redo' : id === 'company' ? 'building2' : 'userplus',
 fromPrice: () => tawjeehFee(), fromSuffix: () => ct.fromSuffix.perWorker,
 start(i){ const a = { adults: 1, children: 0 }; ORDER.forEach(k => { if (i && valid(k, i[k])) a[k] = i[k]; }); return a; },
 order: () => ORDER, isAnswered,
 question(key){ if (ORDER.indexOf(key) < 0) return { title: '', help: '', opts: [] }; const q = c.questions[key]; return { title: q.title, help: q.help, opts: q.options.map(o => Object.assign({}, o)) }; },
 people: { adults: '', children: '' },
 choose: (prev, key, id) => Object.assign({}, prev, { [key]: id }),
 estimate(a){
  if (ORDER.some(k => !isAnswered(a, k))) return null;
  const n = Math.max(1, Number(a.workers) || 1);
  const groups = [{ title: c.groupTitle, lines: [{ name: c.line, amount: tawjeehFee() }], count: n }];
  const notes = [c.notes.general]; if (a.format === 'group' || n >= 5) notes.push(c.notes.group); if (a.reason === 'company') notes.push(c.notes.company);
  return { title: c.resultTitle, summary: [c.summary.reason.replace('{label}', label('reason', a.reason)), c.summary.format.replace('{label}', label('format', a.format)), c.summary.workers.replace('{n}', String(n))], groups, total: sumGroups(groups), amerTotal: null, notes };
 },
 notIncluded: () => c.notIncluded,
 messages: ct.messages.tawjeeh
};
})();
// port of lib/calc/tasheel.ts
M.tasheel = (function(){
const c = T('tasheel-services.json').calculator, L = c.lines;
const icons = { hire: 'userplus', renew: 'redo', permit: 'badge', parttime: 'clock3', cancel: 'userminus' };
const offerKey = { unskilled: 'employmentOfferUnskilled', ug: 'employmentOfferGraduate', pg: 'employmentOfferPostgrad', phd: 'employmentOfferPhd' };
const labourKey = { cat1: 'employmentLabourCat1', cat2: 'employmentLabourCat2', cat3: 'employmentLabourCat3' };
const renewalKey = (cat, skill) => 'employmentRenewal' + (cat === 'cat3' ? 'Cat3' : 'Cat2') + (skill === 'unskilled' ? 'Unskilled' : 'Skilled');
const optionFee = { education: id => fee(offerKey[id] || ''), category: id => fee(labourKey[id] || '') };
const round = n => Math.round(n * 100) / 100;
const fill = (t, v) => t.replace(/\{(\w+)\}/g, (_, k) => v[k] != null ? v[k] : '');
const isTx = v => ['hire', 'renew', 'permit', 'parttime', 'cancel'].indexOf(v) >= 0;
function lines(a){ switch (a.transaction) {
 case 'hire': return [{ name: L.offer, amount: fee(offerKey[String(a.education)] || 'employmentOfferUnskilled') }, { name: L.labourInsurance, amount: fee('employmentLabourInsurance') }, { name: L.labourFee, amount: fee(labourKey[String(a.category)] || 'employmentLabourCat1') }];
 case 'renew': return [{ name: L.renewalTyping, amount: fee('employmentRenewalTyping') }, { name: L.renewalPayment, amount: fee(renewalKey(a.renewCat, a.skill)) }, { name: L.labourInsurance, amount: fee('employmentLabourInsurance') }];
 case 'permit': case 'parttime': { const part = a.transaction === 'parttime';
  return [part ? { name: L.partTimePermit, amount: fee('employmentPartTimePermit') } : { name: L.workPermit, amount: fee('employmentWorkPermit') }, { name: L.submission, amount: fee('employmentSubmission') }, { name: L.labourInsurance, amount: fee('employmentLabourInsurance') }, { name: L.labourFee, amount: fee(part ? 'employmentLabourPartTime' : 'employmentLabourWorkPermit') }]; }
 case 'cancel': return [{ name: L.labourCancel, amount: fee('employmentLabourCancel') }, { name: L.cancelSubmission, amount: fee('employmentCancelSubmission') }];
 default: return []; } }
const groupsFor = a => [{ title: c.group, lines: lines(a), count: 1 }];
const from = transaction => round(sumGroups(groupsFor({ adults: 0, children: 0, transaction, education: 'unskilled', category: 'cat1', renewCat: 'cat2', skill: 'skilled' })));
const order = a => a.transaction === 'hire' ? ['transaction', 'education', 'category'] : a.transaction === 'renew' ? ['transaction', 'renewCat', 'skill'] : ['transaction'];
const isAnswered = (a, key) => a[key] !== undefined;
const label = (key, id) => { const o = c.questions[key].options.find(o => o.id === id); return o ? o.label : ''; };
return {
 text: c, firstKey: 'transaction', firstIcon: id => icons[id] || 'bizcase', fromPrice: from, fromSuffix: () => ct.fromSuffix.perEmployee,
 start(i){ const a = { adults: 0, children: 0 }; if (i && isTx(i.transaction)) { a.transaction = i.transaction; order(a).slice(1).forEach(k => { if (i[k] !== undefined) a[k] = i[k]; }); } return a; },
 order, isAnswered,
 question(key){ const q = c.questions[key]; if (!q) return { title: '', help: '', opts: [] }; const pr = optionFee[key];
  return { title: q.title, help: q.help, opts: q.options.map(o => Object.assign({}, o, { note: pr ? aed(pr(o.id)) + ' · ' + o.note : o.note })) }; },
 people: { adults: '', children: '' },
 choose(prev, key, id){ if (key === 'transaction' && prev.transaction !== id) return { adults: 0, children: 0, transaction: id }; return Object.assign({}, prev, { [key]: id }); },
 estimate(a){
  if (!isTx(a.transaction) || order(a).some(k => !isAnswered(a, k))) return null;
  const s = c.summary, summary = [];
  if (a.transaction === 'hire') summary.push(s.education + ': ' + label('education', a.education), s.category + ': ' + label('category', a.category));
  if (a.transaction === 'renew') summary.push(s.category + ': ' + label('renewCat', a.renewCat), s.skill + ': ' + label('skill', a.skill));
  const groups = groupsFor(a);
  return { title: c.resultTitles[a.transaction], summary, groups, total: round(sumGroups(groups)), amerTotal: null, notes: [fill(c.notes[a.transaction], { fine: fee('tasheelLateRenewalFine').toLocaleString('en-US') }), c.notes.general] };
 },
 notIncluded: () => c.notIncluded,
 messages: ct.messages.tasheel
};
})();

// port of lib/calc/driving.ts
M.driving = (function(){
const c = T('driving-licence.json').calculator;
const drivingLines = () => [{ name: c.lines.file, amount: fee('drivingFileOpening') }, { name: c.lines.handbook, amount: fee('drivingHandbook') }, { name: c.lines.licence, amount: fee('drivingLicenceIssue') }, { name: c.lines.innovation, amount: fee('drivingInnovationFee') }];
const drivingTotal = () => drivingLines().reduce((s, l) => s + l.amount, 0);
const KEYS = ['route', 'language', 'vehicle', 'age'];
const order = a => a.route === 'new' ? ['route', 'vehicle', 'age'] : ['route', 'language', 'age'];
const valid = (key, v) => c.questions[key].options.some(o => o.id === v);
const label = (key, id) => { const o = c.questions[key].options.find(o => o.id === id); return o ? o.label : ''; };
const isAnswered = (a, key) => a[key] !== undefined;
return {
 text: c, firstKey: 'route', firstIcon: id => id === 'new' ? 'grad' : 'swap', fromPrice: () => drivingTotal(),
 start(i){ const a = { adults: 1, children: 0 }; KEYS.forEach(k => { if (i && valid(k, i[k])) a[k] = i[k]; }); return a; },
 order, isAnswered,
 question(key){ if (KEYS.indexOf(key) < 0) return { title: '', help: '', opts: [] }; const q = c.questions[key]; return { title: q.title, help: q.help, opts: q.options.map(o => Object.assign({}, o)) }; },
 people: { adults: '', children: '' },
 choose(prev, key, id){ const next = Object.assign({}, prev, { [key]: id }); if (key === 'route' && prev.route !== id) { delete next.language; delete next.vehicle; } return next; },
 estimate(a){
  const keys = order(a); if (keys.some(k => !isAnswered(a, k))) return null;
  const isNew = a.route === 'new', groups = [{ title: c.groupTitle, lines: drivingLines(), count: 1 }];
  const notes = [c.notes.general];
  if (!isNew && a.language === 'other') notes.push(c.notes.translation);
  if (isNew) notes.push(c.notes.school);
  if (isNew && a.age === 'under21' && (a.vehicle === 'bus' || a.vehicle === 'heavy')) notes.push(c.notes.age);
  if (!isNew) notes.push(a.age === 'under21' ? c.notes.under21 : c.notes.over21);
  return { title: isNew ? c.resultTitle.new : c.resultTitle.convert, summary: keys.map(k => c.summary[k].replace('{label}', label(k, a[k]))), groups, total: sumGroups(groups), amerTotal: null, notes };
 },
 notIncluded: () => c.notIncluded,
 messages: ct.messages.driving
};
})();
// port of lib/calc/dld.ts
M.dld = (function(){
const c = T('dld-trustee-services.json').calculator;
const icons = { sale: 'swap', gift: 'gift', mortgage: 'landmark', release: 'unlock' };
const isType = v => v in icons;
const fill = (t, v) => t.replace(/\{(\w+)\}/g, (_, k) => String(v[k] != null ? v[k] : ''));
const round = n => Math.round(n * 100) / 100;
const pct = (key, base) => round(base * fee(key) / 100);
const trusteeFee = price => fee(price < fee('dldTrusteeThreshold') ? 'dldTrusteeFeeLow' : 'dldTrusteeFee');
function saleLines(price){ const t = trusteeFee(price);
 return [{ name: fill(c.lines.transfer, { percent: fee('dldTransferPercent') }), amount: pct('dldTransferPercent', price) }, { name: c.lines.trustee, amount: t }, { name: fill(c.lines.vat, { percent: fee('dldVatPercent') }), amount: round(t * fee('dldVatPercent') / 100) }, { name: c.lines.titleDeed, amount: fee('dldTitleDeed') }]; }
const giftFee = price => Math.max(fee('dldGiftMinimum'), pct('dldGiftPercent', price));
const mortgageLines = loan => [{ name: fill(c.lines.mortgage, { percent: fee('dldMortgagePercent') }), amount: pct('dldMortgagePercent', loan) }, { name: c.lines.mortgageAdmin, amount: fee('dldMortgageAdmin') }];
const lowest = key => Math.min.apply(null, c.questions[key].options.map(o => Number(o.id)));
const total = l => l.reduce((s, x) => s + x.amount, 0);
function fromPrice(id){ if (id === 'sale') return total(saleLines(lowest('price'))); if (id === 'gift') return giftFee(lowest('price')); if (id === 'mortgage') return total(mortgageLines(lowest('loan'))); if (id === 'release') return fee('dldMortgageRelease'); return 0; }
function order(a){ if (a.type === 'sale') return a.finance === 'loan' ? ['type', 'price', 'finance', 'loan'] : ['type', 'price', 'finance']; if (a.type === 'gift') return ['type', 'price']; if (a.type === 'mortgage') return ['type', 'loan']; return ['type']; }
const isAnswered = (a, key) => a[key] !== undefined;
const optLabel = (key, id) => { const o = c.questions[key].options.find(o => o.id === id); return o ? o.label : ''; };
return {
 text: c, firstKey: 'type', firstIcon: id => icons[id] || 'landmark', fromPrice,
 start: i => ({ adults: 0, children: 0, type: i && isType(i.type) ? i.type : undefined }), order, isAnswered,
 question(key, a){ const q = c.questions[key]; if (!q) return { title: c.peopleTitle, help: c.peopleHelp, opts: [] };
  if (key === 'price' && a.type === 'sale') return { title: q.title, help: q.help, opts: q.options.map(o => Object.assign({}, o, { note: fillText(ct.optionNotes.dldSale, { amount: aed(total(saleLines(Number(o.id)))) }) + (o.note ? ' · ' + o.note : '') })) };
  if (key === 'price' && a.type === 'gift') return { title: q.title, help: q.help, opts: q.options.map(o => Object.assign({}, o, { note: fillText(ct.optionNotes.dldGift, { amount: aed(giftFee(Number(o.id))) }) })) };
  if (key === 'loan') return { title: q.title, help: q.help, opts: q.options.map(o => Object.assign({}, o, { note: fillText(ct.optionNotes.dldMortgage, { amount: aed(total(mortgageLines(Number(o.id)))) }) })) };
  return { title: q.title, help: q.help, opts: q.options.map(o => Object.assign({}, o)) }; },
 people: { adults: '', children: '' },
 choose(prev, key, id){ if (key === 'type' && prev.type !== id) return { adults: 0, children: 0, type: id }; const next = Object.assign({}, prev, { [key]: id }); if (key === 'finance' && id === 'cash') delete next.loan; return next; },
 estimate(a){
  if (!isType(a.type) || order(a).some(k => !isAnswered(a, k))) return null;
  const price = Number(a.price || 0), loan = Number(a.loan || 0), groups = [], summary = [];
  if (a.type === 'sale') { groups.push({ title: c.groups.transfer, lines: saleLines(price), count: 1 }); summary.push(fill(c.summary.price, { value: optLabel('price', a.price) }));
   if (a.finance === 'loan') { groups.push({ title: c.groups.mortgage, lines: mortgageLines(loan), count: 1 }); summary.push(fill(c.summary.loan, { value: optLabel('loan', a.loan) })); } else summary.push(c.summary.cash); }
  else if (a.type === 'gift') { groups.push({ title: c.groups.transfer, lines: [{ name: fill(c.lines.gift, { percent: fee('dldGiftPercent') }), amount: giftFee(price) }], count: 1 }); summary.push(fill(c.summary.price, { value: optLabel('price', a.price) })); }
  else if (a.type === 'mortgage') { groups.push({ title: c.groups.mortgage, lines: mortgageLines(loan), count: 1 }); summary.push(fill(c.summary.loan, { value: optLabel('loan', a.loan) })); }
  else groups.push({ title: c.groups.transfer, lines: [{ name: c.lines.release, amount: fee('dldMortgageRelease') }], count: 1 });
  const notes = [c.notes[a.type]]; if (a.type === 'sale' && a.finance === 'loan') notes.push(c.notes.mortgage); notes.push(c.notes.general);
  return { title: c.resultTitles[a.type], summary, groups, total: round(sumGroups(groups)), amerTotal: null, notes };
 },
 notIncluded: () => c.notIncluded,
 messages: ct.messages.dld
};
})();
// port of lib/calc/revaluation.ts
M.revaluation = (function(){
const c = T('property-revaluation.json').calculator;
const icons = { residential: 'home', commercial: 'building2', land: 'map' };
const feeKey = { residential: 'revaluationResidential', commercial: 'revaluationCommercial', land: 'revaluationLand' };
const isType = v => v in feeKey;
const count = a => Math.max(1, Number(a.count) || 1);
const giftFee = v => Math.round(v * fee('revaluationGiftRate') / 100);
const order = a => { const b = ['type', 'purpose', 'count']; return a.purpose === 'gift' ? b.concat('value') : b; };
const isAnswered = (a, key) => a[key] !== undefined;
const label = (key, id) => { const o = c.questions[key].options.find(o => o.id === id); return o ? o.label : ''; };
return {
 text: c, firstKey: 'type', firstIcon: id => icons[id] || 'pin', fromPrice: id => isType(id) ? fee(feeKey[id]) : 0,
 start(i){ const a = { adults: 1, children: 0 }; if (i && isType(i.type)) a.type = i.type; if (i && i.purpose && c.questions.purpose.options.some(o => o.id === i.purpose)) a.purpose = i.purpose; return a; },
 order, isAnswered,
 question(key){ const q = c.questions[key]; if (!q) return { title: '', help: '', opts: [] };
  if (key === 'value') return { title: q.title, help: q.help, opts: q.options.map(o => Object.assign({}, o, { note: c.lines.gift.replace(' of {value}', '') + ': ' + aed(giftFee(Number(o.id))) })) };
  return { title: q.title, help: q.help, opts: q.options }; },
 people: { adults: '', children: '' },
 choose(prev, key, id){ const next = Object.assign({}, prev, { [key]: id }); if (key === 'purpose' && id !== 'gift') delete next.value; return next; },
 estimate(a){
  if (!isType(a.type) || order(a).some(k => !isAnswered(a, k))) return null;
  const n = count(a);
  const groups = [{ title: c.groupTitle, lines: [{ name: c.lines[a.type], amount: fee(feeKey[a.type]) }, { name: c.lines.knowledge, amount: fee('revaluationKnowledgeFee') }], count: n }];
  const notes = [c.notes.general]; if (a.type !== 'residential') notes.push(c.notes.from);
  if (a.purpose === 'gift') { const v = Number(a.value); groups.push({ title: c.giftGroupTitle, lines: [{ name: c.lines.gift.replace('{value}', aed(v)), amount: giftFee(v) }], count: 1 }); notes.push(c.notes.gift); }
  return { title: c.resultTitles[a.type], summary: [label('type', a.type), c.summary.purpose.replace('{label}', label('purpose', a.purpose)), c.summary.properties.replace('{n}', String(n))], groups, total: sumGroups(groups), amerTotal: null, notes };
 },
 notIncluded: () => c.notIncluded,
 messages: ct.messages.revaluation
};
})();
// ---------------------------------------------------------------- UI
const WA_NUM = '971566556645';
const UI = T('ui.json').calc, SC = T('ui.json').serviceCalc, RC = T('residency-calculator.json');
const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const waLink = msg => 'https://wa.me/' + WA_NUM + '?text=' + encodeURIComponent(msg);
const ICP = {
 spouse: 'M19 14c1.5-1.5 3-3.2 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.8 0-3 .5-4.5 2-1.5-1.5-2.7-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4 3 5.5l7 7Z',
 child: 'M9 12h.01M15 12h.01M10 16c.5.3 1.2.5 2 .5s1.5-.2 2-.5M19 6.3a9 9 0 0 1 1.8 3.9 2 2 0 0 1 0 3.6 9 9 0 0 1-17.6 0 2 2 0 0 1 0-3.6A9 9 0 0 1 12 3c2 0 3.5 1.1 3.5 2.5s-.9 2.5-2 2.5c-.8 0-1.5-.4-1.5-1',
 parents: 'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM22 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8',
 newborn: 'M12 2a3 3 0 1 0 0 6 3 3 0 0 0 0-6ZM6 22v-5a6 6 0 0 1 12 0v5M9 14h6',
 briefcase: 'M16 20V4a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16M4 6h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2Z',
 bizcase: 'M12 12h.01M16 6V4a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2M22 13a18 18 0 0 1-20 0M4 6h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2Z',
 trend: 'm22 7-8.5 8.5-5-5L2 17M16 7h6v6',
 heart: 'M11 14h2a2 2 0 1 0 0-4h-3c-.6 0-1.1.2-1.4.6L3 16M7 20l1.6-1.4c.3-.4.8-.6 1.4-.6h4c1.1 0 2.1-.4 2.8-1.2l4.6-4.4a2 2 0 0 0-2.75-2.91l-4.2 3.9M2 15l6 6M19.5 8.5c.7-.7 1.5-1.6 1.5-2.7A2.73 2.73 0 0 0 16 4a2.78 2.78 0 0 0-5 1.8c0 1.2.8 2 1.5 2.8L16 12Z',
 hand: 'M11 14h2a2 2 0 1 0 0-4h-3c-.6 0-1.1.2-1.4.6L3 16M7 20l1.6-1.4c.3-.4.8-.6 1.4-.6h4c1.1 0 2.1-.4 2.8-1.2l4.6-4.4a2 2 0 0 0-2.75-2.91l-4.2 3.9M2 15l6 6',
 building: 'M6 22V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18ZM6 12H4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h2M18 9h2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-2M10 6h4M10 10h4M10 14h4M10 18h4',
 building2: 'M3 21h18M5 21V7l8-4v18M19 21V11l-6-4M9 9v.01M9 12v.01M9 15v.01M9 18v.01',
 landmark: 'M3 22h18M6 18v-7M10 18v-7M14 18v-7M18 18v-7M12 2l8 5H4Z',
 badge: 'M3.85 8.62a4 4 0 0 1 4.78-4.77 4 4 0 0 1 6.74 0 4 4 0 0 1 4.78 4.78 4 4 0 0 1 0 6.74 4 4 0 0 1-4.77 4.78 4 4 0 0 1-6.75 0 4 4 0 0 1-4.78-4.77 4 4 0 0 1 0-6.76ZM9 12l2 2 4-4',
 piggy: 'M19 5c-1.5 0-2.8 1.4-3 2-3.5-1.5-11-.3-11 5 0 1.8 0 3 2 4.5V20h4v-2h3v2h4v-4c1-.5 1.7-1 2-2h2v-4h-2c0-1-.5-1.5-1-2V5ZM2 9v1c0 1.1.9 2 2 2h1M16 11h.01',
 crown: 'M11.6 3.3a.5.5 0 0 1 .8 0l2.95 5.6a1 1 0 0 0 1.5.3l4.3-3.7a.5.5 0 0 1 .8.5l-2.8 10.3a1 1 0 0 1-1 .7H5.8a1 1 0 0 1-1-.7L2 6a.5.5 0 0 1 .8-.5L7.1 9.2a1 1 0 0 0 1.5-.3ZM5 21h14',
 clock: 'M21 7.5V6a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h3.5M16 2v4M8 2v4M3 10h5M17.5 17.5 16 16.3V14M22 16a6 6 0 1 1-12 0 6 6 0 0 1 12 0Z',
 zap: 'M4 14a1 1 0 0 1-.78-1.63l9.9-10.2a.5.5 0 0 1 .86.46l-1.92 6.02A1 1 0 0 0 13 10h7a1 1 0 0 1 .78 1.63l-9.9 10.2a.5.5 0 0 1-.86-.46l1.92-6.02A1 1 0 0 0 11 14z',
 steth: 'M11 2v2M5 2v2M5 3H4a2 2 0 0 0-2 2v4a6 6 0 0 0 12 0V5a2 2 0 0 0-2-2h-1M8 15a6 6 0 0 0 12 0v-3M20 10a2 2 0 1 0 0 4 2 2 0 0 0 0-4Z',
 pin: 'M20 10c0 5-5.5 10.2-7.4 11.8a1 1 0 0 1-1.2 0C9.5 20.2 4 15 4 10a8 8 0 0 1 16 0ZM12 13a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z',
 calc: 'M6 2h12a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2ZM8 6h8M16 14v4M16 10h.01M12 10h.01M8 10h.01M12 14h.01M8 14h.01M12 18h.01M8 18h.01',
 wa: 'M21 11.5a8.4 8.4 0 0 1-12.5 7.3L3 21l2.2-5.3A8.4 8.4 0 1 1 21 11.5Z',
 pdf: 'M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8ZM14 3v5h5M9 13h6M9 17h4',
 share: 'M18 8a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM6 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM18 22a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM8.6 13.5l6.8 4M15.4 6.5l-6.8 4',
 copy: 'M8 8h12v12H8zM4 16V4h12',
 edit: 'M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z',
 redo: 'M3 12a9 9 0 1 0 3-6.7L3 8M3 3v5h5',
 back: 'M19 12H5M12 19l-7-7 7-7',
 check: 'M20 6 9 17l-5-5',
 plus: 'M12 5v14M5 12h14', minus: 'M5 12h14', x: 'M18 6 6 18M6 6l12 12',
 chev: 'm9 18 6-6-6-6', arrow: 'M5 12h14M13 6l6 6-6 6', info: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20ZM12 16v-4M12 8h.01',
 plane: 'M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z',
 idcard: 'M16 10h2M16 14h2M6.17 15a3 3 0 0 1 5.66 0M9 11a2 2 0 1 0 0-4 2 2 0 0 0 0 4ZM4 5h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Z',
 folder: 'M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z',
 swap: 'M8 3 4 7l4 4M4 7h16M16 21l4-4-4-4M20 17H4', stamp: 'M5 22h14M19.27 13.73A2.5 2.5 0 0 0 17.5 13h-11A2.5 2.5 0 0 0 4 15.5V17a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-1.5c0-.66-.26-1.3-.73-1.77ZM14 13V8.5C14 7 15 7 15 5a3 3 0 0 0-6 0c0 2 1 2 1 3.5V13',
 wallet: 'M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4',
 home: 'M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8M3 10a2 2 0 0 1 .7-1.5l7-6a2 2 0 0 1 2.6 0l7 6A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z',
 userplus: 'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM19 8v6M22 11h-6', userminus: 'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM22 11h-6',
 clock3: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20ZM12 6v6h4', shield: 'M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1zM9 12l2 2 4-4',
 shieldplus: 'M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1zM9 12h6M12 9v6',
 grad: 'M21.42 10.92a1 1 0 0 0-.02-1.84L12.83 5.18a2 2 0 0 0-1.66 0L2.6 9.08a1 1 0 0 0 0 1.83l8.57 3.91a2 2 0 0 0 1.66 0zM22 10v6M6 12.5V16a6 3 0 0 0 12 0v-3.5',
 gift: 'M3 8h18v4H3zM12 8v13M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7M7.5 8a2.5 2.5 0 0 1 0-5C9.5 3 12 8 12 8s2.5-5 4.5-5a2.5 2.5 0 0 1 0 5',
 unlock: 'M5 11h14v11H5zM7 11V7a5 5 0 0 1 9.9-1', map: 'M14.1 6 9.9 3.9a2 2 0 0 0-1.8 0L3.6 6.2A1 1 0 0 0 3 7v13a1 1 0 0 0 1.4.9l4.7-2.4a2 2 0 0 1 1.8 0l4.2 2.1a2 2 0 0 0 1.8 0l4.5-2.3A1 1 0 0 0 21 17.4V4.6a1 1 0 0 0-1.4-.9l-4.7 2.4a2 2 0 0 1-1.8 0ZM9 4v14M15 6v14'
};
const ico = (k, s) => '<svg class="fvc-i" viewBox="0 0 24 24" width="' + (s || 18) + '" height="' + (s || 18) + '" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + (ICP[k] || ICP.calc) + '"/></svg>';

/* the receipt: printable PDF in a new window */
/* the branded estimate (public/blc/blc-receipt.js); the plain one stays as a fallback */
(function(){ if (window.BLReceipt || document.querySelector('script[src*="blc-receipt.js"]')) return; const s = document.createElement('script'); s.src = '/blc/blc-receipt.js?v=2'; s.defer = true; document.head.appendChild(s); })();
function printReceipt(o){
 if (window.BLReceipt) {
  window.BLReceipt({ title: o.title, summary: o.summary, lead: 'Estimated government fees, prepared with the Brightlink calculator.',
   groups: o.groups.map(g => ({ title: g.title + (g.count > 1 ? ' × ' + g.count : ''), lines: g.lines })),
   totalLabel: o.totalLabel, totalText: o.totalText, notes: o.notes, notIncluded: o.notIncluded, notIncludedTitle: o.notIncludedTitle, extra: o.extra });
  return;
 }
 const w = window.open('', '_blank'); if (!w) return;
 const date = new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
 const rows = o.groups.map(g => '<tr class="g"><td colspan="2">' + esc(g.title) + (g.count > 1 ? ' × ' + g.count : '') + '</td></tr>' + g.lines.map(l => '<tr><td>' + esc(l.name) + '</td><td>' + esc(l.text) + '</td></tr>').join('')).join('');
 w.document.write('<!doctype html><html><head><meta charset="utf-8"><title>' + esc(o.title) + ' · Brightlink</title><style>body{font:14px/1.5 system-ui,Segoe UI,Arial,sans-serif;color:#141012;margin:40px auto;max-width:720px;padding:0 24px}header{display:flex;justify-content:space-between;align-items:flex-end;border-bottom:3px solid #EB2433;padding-bottom:14px;margin-bottom:22px}header b{font-size:22px}header img.lg{height:46px;width:auto;display:block;margin-bottom:6px}header small{color:#6b6064}h1{font-size:20px;margin:0 0 6px}.chips{color:#6b6064;margin:0 0 18px}table{width:100%;border-collapse:collapse}td{padding:8px 0;border-bottom:1px solid #eee}td+td{text-align:right;white-space:nowrap}tr.g td{font-weight:700;padding-top:16px;border-bottom:1px solid #ddd}.tot{display:flex;justify-content:space-between;font-size:20px;font-weight:800;margin:18px 0;padding:14px 16px;background:#fdf0f1;border-radius:10px}ul{padding-left:18px;color:#4a4044}h2{font-size:14px;margin:22px 0 6px}footer{margin-top:30px;color:#6b6064;font-size:12px;border-top:1px solid #eee;padding-top:12px}@media print{body{margin:0 auto}}</style></head><body><header><div><img class="lg" src="' + esc(location.origin + '/wp-content/uploads/2026/09/cropped-cropped-Brightlink-consulting-logo-main-1-768x193.png') + '" alt="Brightlink Management Consultancy"><br><small>brightlinkconsulting.ae · +971 56 655 6645 · info@brightlinkconsulting.ae</small></div><small>' + esc(date) + '</small></header><h1>' + esc(o.title) + '</h1><p class="chips">' + o.summary.map(esc).join(' · ') + '</p><table>' + rows + '</table><div class="tot"><span>' + esc(o.totalLabel) + '</span><span>' + esc(o.totalText) + '</span></div>' + (o.extra || '') + (o.notes.length ? '<h2>Notes</h2><ul>' + o.notes.map(n => '<li>' + esc(n) + '</li>').join('') + '</ul>' : '') + (o.notIncluded && o.notIncluded.length ? '<h2>' + esc(o.notIncludedTitle) + '</h2><ul>' + o.notIncluded.map(n => '<li>' + esc(n) + '</li>').join('') + '</ul>' : '') + '<footer>Estimate only. Government fees can change; your adviser confirms every amount before anything is paid.</footer><script>onload=function(){setTimeout(function(){print()},400)}<\/script></body></html>');
 w.document.close();
}
function shareText(title, text, btn){
 const url = location.href.split('#')[0];
 if (navigator.share) { navigator.share({ title, text, url }).catch(() => {}); return; }
 const done = () => { if (btn) { const s = btn.querySelector('span'); const o = s.textContent; s.textContent = UI.copied; setTimeout(() => { s.textContent = o; }, 1600); } };
 if (navigator.clipboard) navigator.clipboard.writeText(text + '\n' + url).then(done, done); else done();
}
function copyText(text, btn){
 const done = () => { const s = btn.querySelector('span'); const o = s.textContent; s.textContent = UI.copied; btn.classList.add('on'); setTimeout(() => { s.textContent = o; btn.classList.remove('on'); }, 1600); };
 if (navigator.clipboard) navigator.clipboard.writeText(text).then(done, done); else done();
}
const actionsHTML = waText => '<div class="fvc-acts"><a class="fvc-wa" target="_blank" rel="noopener" href="' + esc(waLink(waText)) + '">' + ico('wa') + '<span>' + esc(SC.sendQuote) + '</span></a><div class="fvc-acts2"><button type="button" class="fvc-b" data-act="pdf">' + ico('pdf', 16) + '<span>PDF</span></button><button type="button" class="fvc-b" data-act="share">' + ico('share', 16) + '<span>Share</span></button><button type="button" class="fvc-b" data-act="copy">' + ico('copy', 16) + '<span>' + esc(UI.copy) + '</span></button><button type="button" class="fvc-b" data-act="restart">' + ico('redo', 16) + '<span>' + esc(UI.restart) + '</span></button></div></div>';

/* the frame every calculator is drawn in: dark head, progress bar, scrolling body, footer bar */
function frameHTML(o){
 return '<div class="fvc-top"><span class="fvc-ti">' + ico('calc', 20) + '</span><h3>' + esc(o.title) + '</h3><span class="fvc-badge"><i></i>' + esc(o.badge) + '</span>' + (o.close ? '<button type="button" class="fvc-x" data-act="close" aria-label="' + esc(UI.close) + '">' + ico('x', 16) + '</button>' : '') + '</div>'
  + '<div class="fvc-bar"><i style="width:' + o.pct + '%"></i></div>'
  + '<div class="fvc-body">' + (o.chips.length ? '<div class="fvc-ans">' + o.chips.map(c => '<button type="button" class="fvc-chip" ' + (c.pre ? 'data-pre' : 'data-edit') + '="' + c.k + '" title="' + esc(UI.changeAnswer) + '">' + ico('check', 13) + '<b>' + esc(c.t) + '</b>' + ico('edit', 12) + '</button>').join('') + '</div>' : '') + o.body + '</div>'
  + '<div class="fvc-bot">' + (o.back ? '<button type="button" class="fvc-back" data-act="back">' + ico('back', 14) + esc(UI.back) + '</button>' : '<span>' + esc(o.consultText || '') + '</span>') + (o.consultLink ? '<a target="_blank" rel="noopener" href="' + esc(waLink(o.consultMsg)) + '">' + esc(o.consultLink) + ico('arrow', 14) + '</a>' : '') + '</div>';
}
const stepHead = (n, total, q) => '<span class="fvc-stepn">' + esc(fillText(UI.stepOf, { n, total })) + '</span><h4>' + esc(q.title) + '</h4>' + (q.help ? '<p class="fvc-help">' + esc(q.help) + '</p>' : '');
function optRow(k, o, on, price, iconKey){
 return '<button type="button" class="fvc-row1' + (on ? ' on' : '') + '" data-k="' + k + '" data-id="' + esc(o.id) + '"><span class="fvc-oi">' + ico(iconKey, 20) + '</span><span class="fvc-ot"><b>' + esc(o.label) + (o.tag ? ' <em class="fvc-tag">' + esc(o.tag) + '</em>' : '') + '</b>' + (o.note ? '<small>' + esc(o.note) + '</small>' : '') + '</span>' + (price ? '<span class="fvc-from"><small>' + esc(UI.from) + '</small><b class="notranslate">' + esc(price) + '</b>' + (o.suffix ? '<small>' + esc(o.suffix) + '</small>' : '') + '</span>' : '') + '<span class="fvc-chev">' + ico('chev', 16) + '</span></button>';
}
function optCard(k, o, on){
 return '<button type="button" class="fvc-opt' + (on ? ' on' : '') + '" data-k="' + k + '" data-id="' + esc(o.id) + '"><span class="fvc-rad"></span><span class="fvc-ot"><b>' + esc(o.label) + (o.tag ? ' <em class="fvc-tag">' + esc(o.tag) + '</em>' : '') + '</b>' + (o.note ? '<small>' + esc(o.note) + '</small>' : '') + '</span></button>';
}
const resActs = (waText, label) => '<a class="fvc-wa" target="_blank" rel="noopener" href="' + esc(waLink(waText)) + '">' + ico('wa', 18) + '<span>' + esc(label) + '</span></a><div class="fvc-acts2"><button type="button" class="fvc-b" data-act="copy">' + ico('copy', 15) + '<span>' + esc(UI.copy) + '</span></button><button type="button" class="fvc-b" data-act="pdf">' + ico('pdf', 15) + '<span>PDF</span></button><button type="button" class="fvc-b" data-act="share">' + ico('share', 15) + '<span>Share</span></button><button type="button" class="fvc-b ed" data-act="edit">' + ico('edit', 15) + '<span>' + esc(UI.edit) + '</span></button><button type="button" class="fvc-b" data-act="restart">' + ico('redo', 15) + '<span>' + esc(UI.restart) + '</span></button></div>';
const notesBox = list => list.length ? '<ul class="fvc-notes">' + list.map(n => '<li>' + ico('info', 14) + '<span>' + esc(n) + '</span></li>').join('') + '</ul>' : '';

/* the finished estimate opens in a pop-up (desktop: centred window; phone: full-height sheet) */
let FVC_MODAL = null;
function resultModal(o){
 if (!FVC_MODAL) {
  FVC_MODAL = document.createElement('div'); FVC_MODAL.className = 'fvc-modal'; FVC_MODAL.hidden = true;
  FVC_MODAL.setAttribute('role', 'dialog'); FVC_MODAL.setAttribute('aria-modal', 'true');
  FVC_MODAL.innerHTML = '<div class="fvc-mbox fvc"></div>';
  document.body.appendChild(FVC_MODAL);
  FVC_MODAL.addEventListener('click', ev => {
   if (ev.target === FVC_MODAL || ev.target.closest('[data-act="close"]')) { ev.preventDefault(); closeResultModal(); return; }
   if (FVC_MODAL.__handler) FVC_MODAL.__handler(ev);
  });
  document.addEventListener('keydown', ev => { if (ev.key === 'Escape' && FVC_MODAL && !FVC_MODAL.hidden) closeResultModal(); });
 }
 const box = FVC_MODAL.querySelector('.fvc-mbox');
 box.innerHTML = frameHTML({ title: o.title, badge: o.badge, close: true, pct: 100, chips: [], body: o.body, back: 0, consultText: o.consultText, consultLink: o.consultLink, consultMsg: o.consultMsg });
 FVC_MODAL.__handler = o.handler;
 FVC_MODAL.hidden = false; document.documentElement.classList.add('fvc-modal-open');
 const b = box.querySelector('.fvc-body'); if (b) b.scrollTop = 0;
 setTimeout(() => { const x = box.querySelector('.fvc-x'); if (x) x.focus({ preventScroll: true }); }, 30);
}
function closeResultModal(){ if (FVC_MODAL) { FVC_MODAL.hidden = true; document.documentElement.classList.remove('fvc-modal-open'); } }
/* ---------------------------------------------------------------- step calculator (CalcModel) */
function StepCalc(host, model, initial, opts){
 opts = opts || {};
 let a = model.start(initial || {}), peopleOk = false, editing = null, amerOpen = false;
 const c = model.text;
 const answered = k => model.isAnswered(a, k) && (k !== 'people' || peopleOk || (model.peopleConfirmed && model.peopleConfirmed(a)));
 const optLabel = (k, id) => { const q = model.question(k, a); const o = q.opts.find(o => o.id === id); return o ? o.label : id; };
 const answerText = k => k === 'people' ? whoText(a.adults, a.children) : optLabel(k, a[k]);
 const current = () => editing || model.order(a).find(k => !answered(k)) || null;
 function peopleHTML(){
  const row = (key, label, sub) => '<div class="fvc-cnt"><span><b>' + esc(label) + '</b>' + (sub ? '<small>' + esc(sub) + '</small>' : '') + '</span><div class="fvc-stp"><button type="button" data-pc="' + key + '" data-d="-1" aria-label="' + esc(fillText(UI.fewer, { label })) + '"' + (a[key] <= 0 ? ' disabled' : '') + '>' + ico('minus', 16) + '</button><output>' + a[key] + '</output><button type="button" data-pc="' + key + '" data-d="1" aria-label="' + esc(fillText(UI.more, { label })) + '">' + ico('plus', 16) + '</button></div></div>';
  return '<div class="fvc-people">' + row('adults', UI.adults, model.people.adults) + (model.people.children && model.people.children !== 'Not used' ? row('children', UI.children, model.people.children) : '') + '</div><button type="button" class="fvc-go" data-act="people"' + (a.adults + a.children > 0 ? '' : ' disabled') + '><span>' + esc(UI.continue) + '</span>' + ico('arrow', 16) + '</button>';
 }
 function waMsg(e){
  const L = [model.messages.intro, '', e.title].concat(e.summary.map(s => '• ' + s), ['']);
  e.groups.forEach(g => { L.push(g.title + (g.count > 1 ? ' × ' + g.count : '')); g.lines.forEach(l => L.push('  - ' + l.name + ': ' + aed(l.amount))); });
  L.push('', (c.totalLabel || 'Total') + ': ' + aed(e.total), '', UI.messageEnding);
  return L.join('\n');
 }
 function resultHTML(e){
  const groups = '<div class="fvc-tbl">' + e.groups.map(g => { const per = g.lines.reduce((s, l) => s + l.amount, 0);
   return '<div class="fvc-gh"><b>' + esc(g.title) + '</b>' + (g.count > 1 ? '<span>× ' + g.count + '</span>' : '') + '</div>' + g.lines.map(l => '<div class="fvc-l"><span>' + esc(l.name) + '</span><b class="notranslate">' + esc(aed(l.amount)) + '</b></div>').join('') + (g.count > 1 ? '<div class="fvc-l sub"><span>' + g.count + ' × ' + esc(aed(per)) + '</span><b class="notranslate">' + esc(aed(per * g.count)) + '</b></div>' : ''); }).join('') + '<div class="fvc-tot"><span>' + esc(c.totalLabel || 'Total') + '</span><b class="notranslate">' + esc(aed(e.total)) + '</b></div></div>';
  let amer = '';
  if (e.amerTotal != null && e.amerTotal > e.total) amer = '<div class="fvc-box fvc-amer"><button type="button" data-act="amer">' + esc(amerOpen ? UI.amerHide : UI.amerShow) + ico('chev', 14) + '</button>' + (amerOpen ? '<div class="fvc-l"><span>' + esc(UI.amerOnline) + '</span><b class="notranslate">' + esc(aed(e.total)) + '</b></div><div class="fvc-l"><span>' + esc(UI.amerCentre) + '</span><b class="notranslate">' + esc(aed(e.amerTotal)) + '</b></div><p>' + esc(fillText(UI.amerSaving, { amount: aed(e.amerTotal - e.total) })) + '</p>' : '') + '</div>';
  const ni = model.notIncluded(a);
  return '<div class="fvc-res"><span class="fvc-stepn">' + esc(c.resultLabel || SC.live) + '</span><h4>' + esc(e.title) + '</h4><p class="fvc-sub">' + e.summary.map(esc).join(' · ') + '</p>' + groups + amer + (ni && ni.length ? '<div class="fvc-box"><span class="fvc-bh">' + esc(c.notIncludedTitle) + '</span><ul class="fvc-ni">' + ni.map(n => '<li>' + esc(n) + '</li>').join('') + '</ul></div>' : '') + notesBox(e.notes) + resActs(waMsg(e), c.whatsappButton || SC.sendQuote) + '</div>';
 }
 let wasDone = false, touched = false;
 function render(){
  const ord = model.order(a), cur = current(), e = cur ? null : model.estimate(a);
  const done = ord.filter(k => answered(k) && k !== cur).length, total = ord.length;
  const chips = (opts.preChips || []).concat(ord.filter(k => k !== cur && answered(k)).map(k => ({ k, t: answerText(k) })));
  let body = '';
  if (cur) {
   const q = model.question(cur, a);
   body = stepHead(ord.indexOf(cur) + 1, total, q);
   if (cur === 'people') body += peopleHTML();
   else if (cur === model.firstKey) body += '<div class="fvc-rows">' + q.opts.map(o => { const p = model.fromPrice(o.id); return optRow(cur, Object.assign({}, o, { suffix: model.fromSuffix ? model.fromSuffix(o.id) : '' }), a[cur] === o.id, p ? aed(p) : '', model.firstIcon(o.id)); }).join('') + '</div>';
   else body += '<div class="fvc-opts' + (q.opts.length > 2 ? ' g3' : '') + '">' + q.opts.map(o => optCard(cur, o, a[cur] === o.id)).join('') + '</div>';
  } else if (e) body = resultHTML(e);
  host.innerHTML = frameHTML({ title: c.title, badge: c.badge || UI.live, close: opts.onClose, pct: Math.round((cur ? done : total) / total * 100), chips, body, back: cur && (ord.indexOf(cur) > 0 || editing || opts.onLeave) ? 1 : 0, consultText: c.consultText, consultLink: c.consultLink, consultMsg: model.messages.consult });
  if (opts.onChange) opts.onChange(e);
  if (e && !wasDone && touched) resultModal({ title: c.title, badge: c.badge || UI.live, body: resultHTML(e), consultText: c.consultText, consultLink: c.consultLink, consultMsg: model.messages.consult, handler: onClick });
  wasDone = !!e;
 }
 function onClick(ev){
  const t = ev.target.closest('button'); if (!t) return;
  const inModal = FVC_MODAL && FVC_MODAL.contains(t);
  if (!inModal && !host.contains(t)) return;
  touched = true;
  if (inModal && ['edit', 'restart', 'amer'].indexOf(t.dataset.act) >= 0 && t.dataset.act !== 'amer') closeResultModal();
  if (t.dataset.pre) { opts.onLeave(t.dataset.pre); return; }
  if (t.dataset.k) { a = model.choose(a, t.dataset.k, t.dataset.id); editing = null; render(); top(); return; }
  if (t.dataset.pc) { const k = t.dataset.pc; a = Object.assign({}, a, { [k]: Math.max(0, Math.min(20, a[k] + Number(t.dataset.d))) }); render(); return; }
  if (t.dataset.edit) { editing = t.dataset.edit; if (editing === 'people') peopleOk = false; render(); top(); return; }
  const act = t.dataset.act;
  if (act === 'close') opts.onClose();
  else if (act === 'people') { peopleOk = true; editing = null; render(); top(); }
  else if (act === 'back') { const ord = model.order(a), i = ord.indexOf(current()); if (i <= 0 && !editing && opts.onLeave) { opts.onLeave(); return; } editing = i > 0 ? ord[i - 1] : null; if (editing === 'people') peopleOk = false; render(); }
  else if (act === 'edit') { const ord = model.order(a); editing = ord[ord.length - 1]; if (editing === 'people') peopleOk = false; render(); }
  else if (act === 'amer') { amerOpen = !amerOpen; render(); if (inModal) { const e2 = model.estimate(a); if (e2) resultModal({ title: c.title, badge: c.badge || UI.live, body: resultHTML(e2), consultText: c.consultText, consultLink: c.consultLink, consultMsg: model.messages.consult, handler: onClick }); } }
  else if (act === 'restart') { a = model.start(initial || {}); peopleOk = false; editing = null; amerOpen = false; render(); top(); }
  else if (act === 'pdf' || act === 'share' || act === 'copy') {
   const e = model.estimate(a); if (!e) return;
   if (act === 'copy') copyText(waMsg(e), t);
   else if (act === 'share') shareText(e.title, waMsg(e), t);
   else printReceipt({ title: e.title, summary: e.summary, groups: e.groups.map(g => ({ title: g.title, count: g.count, lines: g.lines.map(l => ({ name: l.name, text: aed(l.amount) })) })), totalLabel: c.totalLabel || 'Total', totalText: aed(e.total), notes: e.notes, notIncluded: model.notIncluded(a), notIncludedTitle: c.notIncludedTitle });
  }
}
 host.addEventListener('click', onClick);
 function top(){ const b = host.querySelector('.fvc-body'); if (b) b.scrollTop = 0; if (opts.noScroll) return; const r = host.getBoundingClientRect(); if (r.top < 0) host.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
 render();
 return { reset(i){ initial = i || initial; a = model.start(initial || {}); peopleOk = false; editing = null; render(); } };
}
/* ---------------------------------------------------------------- residency calculator (other emirates; Dubai handed to the Dubai models) */
function ResCalc(host, cfgId, initial, opts){
 opts = opts || {};
 const cfg = M.resPages.configs[cfgId], P = M.resPages, R = M.res, Q = RC.questions, PE = RC.people, L = RC.lines, RR = RC.result;
 const text = cfg.text, consultMsg = text.consultMessage || ct.messages.family.consult;
 const LICON = { entry_permit: 'plane', change_status: 'swap', medical_normal: 'steth', medical_vip: 'steth', emirates_id: 'idcard', issue_residence: 'landmark', sponsor_file: 'folder', dependent_deposit: 'wallet', birth_attestation: 'stamp', property_valuation: 'home' };
 let st, inDubai = false;
 const blank = () => ({ dob: '', age: '', location: undefined, medical: 'normal', attest: true });
 function fresh(){
  const pr = cfg.preset(initial || {});
  const single = cfg.routes.length === 1;
  st = { route: pr.route || (single ? cfg.routes[0].id : undefined), newborn: !!pr.newborn || cfgId === 'newborn', emirate: undefined, app: pr.app, file: undefined, deposit: undefined, people: [], peopleOk: false, editing: null, date: R.dubaiToday() };
  for (let i = 0; i < (pr.cards || 1); i++) st.people.push(blank());
  inDubai = false;
 }
 const routeDef = () => cfg.routes.find(r => r.id === st.route);
 const category = () => P.routeCategory(routeDef(), st.newborn);
 const catDef = () => category() ? R.CATEGORIES[category()] : null;
 const priceCat = () => { const c = catDef(); if (!c) return null; return st.app === 'renewal' && c.renewal !== 'manual_quote' ? c.renewal : category(); };
 const isNewbornCat = () => { const c = priceCat(); return c && R.CATEGORIES[c].applicant === 'newborn'; };
 const isPrincipal = () => { const c = catDef(); return c && c.applicant === 'principal'; };
 function order(){
  const q = [];
  if (cfg.routes.length > 1) q.push('route');
  const r = routeDef(); if (r && r.dubaiOnly) return q;
  q.push('emirate'); if (st.emirate === 'dubai') return q;
  q.push('app');
  const pc = priceCat();
  if (pc && st.app) { const d = R.CATEGORIES[pc]; if (d.fees.indexOf('sponsor_file') >= 0 || d.applicant === 'newborn') q.push('file'); if (d.fees.indexOf('dependent_deposit') >= 0) q.push('deposit'); }
  q.push('people');
  return q;
 }
 const answered = k => k === 'route' ? !!st.route : k === 'emirate' ? !!st.emirate : k === 'app' ? !!st.app : k === 'file' ? st.file !== undefined : k === 'deposit' ? st.deposit !== undefined : k === 'people' ? st.peopleOk : false;
 const current = () => st.editing || order().find(k => !answered(k)) || null;
 const input = () => ({ emirate: st.emirate, category: category(), application: st.app, applicationDate: st.date, sponsorFileRequired: st.file, depositRequired: st.deposit,
  applicants: st.people.map(p => ({ dob: p.dob || undefined, age: p.dob ? undefined : (p.age === '' ? undefined : Number(p.age)), location: p.location, medical: p.medical, birthAttestation: p.attest })) });
 const routeText = id => { const o = (text.routes || []).find(o => o.id === id); return o ? o.label : id; };
 const emirateText = id => RC.emirates[id] || id;
 const fmtA = a => a == null ? '' : P.aedAmount(a).replace(/\.00$/, '');
 function routeFrom(r){
  /* as on familyvisauae: a priced route shows its lowest other-emirates estimate; a Dubai-only route shows its Dubai price */
  const cat = P.routeCategory(r, st.newborn);
  if (cat) return P.fromAed(cat);
  if (r.dubai && cfg.dubai) return P.dubaiFromAed(cfg.dubai, r.dubai);
  return null;
 }
 const titleOf = k => k === 'route' ? text.routeTitle : k === 'people' ? (isPrincipal() ? PE.principalTitle : isNewbornCat() ? PE.newbornTitle : PE.title) : k === 'file' ? (isNewbornCat() ? Q.fileNewborn : Q.file).title : k === 'deposit' ? (st.app === 'renewal' ? Q.depositRenewal : Q.deposit).title : Q[k].title;
 function answerText(k){
  if (k === 'route') return routeText(st.route);
  if (k === 'emirate') return emirateText(st.emirate);
  if (k === 'app') return st.app === 'renewal' ? Q.app.renewLabel : Q.app.newLabel;
  if (k === 'file') { const q = isNewbornCat() ? Q.fileNewborn : Q.file; return st.file ? q.requiredLabel : q.existsLabel; }
  if (k === 'deposit') { const q = st.app === 'renewal' ? Q.depositRenewal : Q.deposit; return st.deposit ? q.yesLabel : q.noLabel; }
  if (k === 'people') return st.people.length === 1 ? RC.steps.oneApplicant : fillText(RC.steps.peopleCount, { n: st.people.length });
 }
 function stepBody(k){
  const card = (id, label, note, on) => optCard(k, { id: String(id), label, note }, on);
  if (k === 'route') return '<div class="fvc-rows">' + cfg.routes.map(r => { const o = (text.routes || []).find(o => o.id === r.id) || { id: r.id, label: r.id }; const f = routeFrom(r); return optRow('route', o, st.route === r.id, f != null ? fmtA(f) : '', r.icon); }).join('') + '</div>';
  if (k === 'emirate') return '<div class="fvc-opts g2">' + R.EMIRATES.map(id => { let note = '';
   if (id === 'dubai') { if (cfg.dubai && routeDef() && routeDef().dubai) { const det = Object.assign({}, routeDef().dubai); if (cfg.dubai === 'family' && st.newborn) det.relative = 'newborn'; else if (cfg.dubai === 'family' && initial && initial.relative) det.relative = initial.relative; const df = P.dubaiFromAed(cfg.dubai, det); note = df ? fillText(Q.emirate.dubaiFromNote, { amount: aed(df) }) : ''; } else note = Q.emirate.dubaiNote; }
   else { const c = catDef(); if (c && c.scope !== 'all_except_dubai' && c.scope !== id) note = RC.steps.quoteTag; }
   return card(id, emirateText(id), note, st.emirate === id); }).join('') + '</div>';
  if (k === 'app') return '<div class="fvc-opts">' + card('new', Q.app.newLabel, Q.app.newNote, st.app === 'new') + card('renewal', Q.app.renewLabel, isPrincipal() ? Q.app.principalRenewNote : Q.app.renewNote, st.app === 'renewal') + '</div>';
  if (k === 'file') { const nb = isNewbornCat(), q = nb ? Q.fileNewborn : Q.file, f = P.rateAed(priceCat(), 'sponsor_file');
   return '<div class="fvc-opts">' + card('false', q.existsLabel, q.existsNote, st.file === false) + card('true', q.requiredLabel, nb ? q.requiredNote : fillText(q.requiredNote, { amount: f != null ? P.aedAmount(f) : '' }), st.file === true) + '</div>'; }
  if (k === 'deposit') { const q = st.app === 'renewal' ? Q.depositRenewal : Q.deposit, f = P.rateAed(priceCat(), 'dependent_deposit');
   return '<div class="fvc-opts">' + card('true', q.yesLabel, fillText(q.yesNote, { amount: f != null ? fmtA(f) : '' }), st.deposit === true) + card('false', q.noLabel, q.noNote, st.deposit === false) + '</div>'; }
  if (k === 'people') return peopleBody();
 }
 function peopleBody(){
  const nb = isNewbornCat(), pr = isPrincipal(), renewal = st.app === 'renewal', pc = priceCat();
  const attFee = nb ? P.rateAed(pc, 'birth_attestation') : null;
  let h = '<div class="fvc-date"><label><small>' + esc(PE.appDate) + '</small><input type="date" data-pin="date" value="' + st.date + '"></label><em>' + esc(PE.appDateHelp) + '</em></div>';
  h += st.people.map((p, i) => {
   const name = pr ? PE.principal : nb ? fillText(PE.baby, { n: i + 1 }) : fillText(PE.applicant, { n: i + 1 });
   const age = p.dob ? R.completedAge(p.dob, st.date) : (p.age === '' ? null : Number(p.age));
   const seg = (field, val, label) => '<button type="button" class="fvc-seg' + (p[field] === val ? ' on' : '') + '" data-pf="' + field + '" data-pi="' + i + '" data-v="' + val + '">' + (p[field] === val ? ico('check', 13) : '') + esc(label) + '</button>';
   let c = '<div class="fvc-pc"><div class="fvc-pch"><b>' + esc(name) + '</b>' + (!pr && st.people.length > 1 ? '<button type="button" class="fvc-rm" data-rm="' + i + '">' + ico('x', 13) + esc(PE.remove) + '</button>' : '') + '</div>';
   if (!nb) c += '<div class="fvc-dob"><label><small>' + esc(PE.dob) + '</small><input type="date" data-pin="dob" data-pi="' + i + '" value="' + esc(p.dob) + '" max="' + st.date + '"></label><label class="age"><small>' + esc(PE.orAge) + '</small><input type="number" inputmode="numeric" min="0" max="120" data-pin="age" data-pi="' + i + '" value="' + esc(p.age) + '" placeholder="' + esc(PE.agePlaceholder) + '"' + (p.dob ? ' disabled' : '') + '></label></div>' + (p.dob && age != null ? '<p class="fvc-ageis">' + esc(fillText(PE.ageIs, { age })) + '</p>' : '');
   if (!renewal) c += '<div class="fvc-fld"><small>' + esc(nb ? PE.born : pr ? PE.whereSelf : PE.where) + '</small><div class="fvc-segs">' + seg('location', 'inside', nb ? PE.bornInside : PE.inside) + seg('location', 'outside', nb ? PE.bornOutside : PE.outside) + '</div></div>';
   if (nb) c += '<div class="fvc-fld"><small>' + esc(fillText(PE.attestation, { amount: attFee != null ? fmtA(attFee) : '' })) + '</small><div class="fvc-segs">' + seg('attest', true, PE.attestationNeeded) + seg('attest', false, PE.attestationDone) + '</div></div>';
   if (!nb) c += '<div class="fvc-fld"><small>' + esc(PE.medical) + '</small>' + (age == null ? '<span class="fvc-muted">' + esc(PE.medicalNeedsAge) + '</span>' : age < 18 ? '<span class="fvc-muted">' + esc(PE.medicalUnder18) + '</span>' : '<div class="fvc-segs">' + seg('medical', 'normal', PE.medicalNormal + ' · ' + P.aedAmount(P.rateAed(pc, 'medical_normal') || 0)) + seg('medical', 'vip', PE.medicalVip + ' · ' + P.aedAmount(P.rateAed(pc, 'medical_vip') || 0)) + '</div>') + '</div>';
   return c + '</div>';
  }).join('');
  const r = P.runEstimate(input()); let miss = '';
  if (r.status === 'incomplete') { const who = r.applicant != null ? (pr ? PE.principal : nb ? fillText(PE.baby, { n: r.applicant + 1 }) : fillText(PE.applicant, { n: r.applicant + 1 })) : ''; miss = PE.missing[r.reason] ? fillText(PE.missing[r.reason], { who }) : ''; }
  h += (!pr && st.people.length < 12 ? '<button type="button" class="fvc-add" data-act="add">' + ico('plus', 15) + esc(nb ? PE.addBaby : PE.add) + '</button>' : '') + (miss ? '<p class="fvc-miss">' + esc(miss) + '</p>' : '') + '<button type="button" class="fvc-go" data-act="people"' + (r.status === 'incomplete' ? ' disabled' : '') + '><span>' + esc(PE.continue) + '</span>' + ico('arrow', 16) + '</button>';
  return h;
 }
 function quoteHTML(reason){ const q = RC.quotes[reason] || RC.quotes.unknown_category;
  const msg = [RC.whatsapp.intro, RC.whatsapp.category + ': ' + (category() ? RC.categories[category()] : routeText(st.route)), st.emirate ? RC.whatsapp.emirate + ': ' + emirateText(st.emirate) : '', RC.whatsapp.quote + ': ' + RC.whatsapp.quoteValue].filter(Boolean).join('\n');
  return '<div class="fvc-quote"><span class="fvc-oi">' + ico('wa', 22) + '</span><h4>' + esc(q.title) + '</h4><p>' + esc(q.text) + '</p><a class="fvc-wa" target="_blank" rel="noopener" href="' + esc(waLink(msg)) + '">' + ico('wa', 18) + '<span>' + esc(RC.quotes.button) + '</span></a><div class="fvc-acts2"><button type="button" class="fvc-b ed" data-act="edit">' + ico('edit', 15) + '<span>' + esc(RC.result.edit) + '</span></button><button type="button" class="fvc-b" data-act="restart">' + ico('redo', 15) + '<span>' + esc(RC.result.restart) + '</span></button></div></div>';
 }
 const appName = (i, nb) => isPrincipal() ? PE.principal : nb ? fillText(PE.baby, { n: i + 1 }) : fillText(PE.applicant, { n: i + 1 });
 function resultHTML(r){
  const years = R.CATEGORIES[r.priceCategory].validityYears, nb = R.CATEGORIES[r.priceCategory].applicant === 'newborn';
  const line = (code, fils) => '<div class="fvc-l"><span>' + ico(LICON[code] || 'check', 15) + esc(L[code]) + '</span><b class="notranslate">' + esc(R.aedFils(fils)) + '</b></div>';
  let t = '<div class="fvc-tbl">';
  r.applicants.forEach((ap, i) => { const meta = [ap.age != null ? fillText(RR.age, { age: ap.age }) : RC.bands[ap.ageBand], ap.location === 'inside' ? RR.inside : ap.location === 'outside' ? RR.outside : ''].filter(Boolean).join(' · ');
   t += '<div class="fvc-gh"><b>' + esc(appName(i, nb)) + '</b><span>' + esc(meta) + '</span></div>' + ap.lines.map(l => line(l.code, l.fils)).join('') + (r.applicants.length > 1 ? '<div class="fvc-l sub"><span>' + esc(RR.subtotal) + '</span><b class="notranslate">' + esc(R.aedFils(ap.subtotalFils)) + '</b></div>' : ''); });
  if (r.sponsorFileCharged) t += '<div class="fvc-gh"><b>' + esc(RR.sponsorTitle) + '</b></div>' + line('sponsor_file', r.sponsorFileFils);
  t += '<div class="fvc-tot"><span>' + esc(RR.government) + '</span><b class="notranslate">' + esc(R.aedFils(r.governmentFils)) + '</b></div></div>';
  if (r.depositFils > 0) { const per = r.applicants.find(a => a.depositFils > 0).depositFils;
   t += '<div class="fvc-box"><span class="fvc-bh">' + esc(RR.depositTitle) + '</span><div class="fvc-l"><span>' + ico('wallet', 15) + esc(fillText(RR.depositLine, { n: r.applicants.filter(a => a.depositFils > 0).length, amount: R.aedFils(per) })) + '</span><b class="notranslate">' + esc(R.aedFils(r.depositFils)) + '</b></div><div class="fvc-l known"><span>' + esc(RR.known) + '</span><b class="notranslate">' + esc(R.aedFils(r.knownBeforeQuotesFils)) + '</b></div></div>'; }
  t += '<div class="fvc-box"><span class="fvc-bh">' + esc(RR.pendingTitle) + '</span><div class="fvc-l"><span>' + esc(RR.insurance) + '</span><em>' + esc(RR.insuranceValue) + '</em></div><div class="fvc-l"><span>' + esc(RR.service) + '</span><em>' + esc(RR.serviceValue) + '</em></div></div>';
  const notes = r.flags.map(f => RC.notes[f]).filter(Boolean).concat(RR.wording);
  return '<div class="fvc-res"><span class="fvc-stepn">' + esc(RR.label) + '</span><h4>' + esc(RC.categories[r.category]) + '</h4><p class="fvc-sub">' + [emirateText(r.emirate), r.application === 'renewal' ? RR.renewal : RR.newApp, fillText(RR.years, { years })].map(esc).join(' · ') + '</p>' + t + notesBox(notes) + '<p class="fvc-src">' + esc(fillText(RR.source, { date: FVDATA.fees.residency.residencySheetDate })) + '</p>' + resActs(waMsg(r), RR.whatsappButton) + '</div>';
 }
 function waMsg(r){
  const W = RC.whatsapp, nb = R.CATEGORIES[r.priceCategory].applicant === 'newborn', cat = R.CATEGORIES[r.priceCategory];
  const Lm = [W.intro, W.emirate + ': ' + emirateText(r.emirate), W.category + ': ' + RC.categories[r.category], W.application + ': ' + (r.application === 'renewal' ? RR.renewal : RR.newApp), W.people + ': ' + r.applicants.length, W.date + ': ' + st.date];
  r.applicants.forEach((ap, i) => { const bits = [ap.age != null ? fillText(RR.age, { age: ap.age }) : RC.bands[ap.ageBand]]; if (ap.location !== 'not_applicable') bits.push(ap.location === 'inside' ? RR.inside : RR.outside);
   bits.push(nb ? fillText(W.attestation, { choice: ap.birthAttestation ? W.attestationYes : W.attestationNo }) : ap.medical === 'not_required' ? W.noMedical : fillText(W.medical, { choice: ap.medical === 'vip' ? PE.medicalVip : PE.medicalNormal }));
   Lm.push(fillText(W.applicant, { n: i + 1 }) + ': ' + bits.join(', ')); });
  Lm.push(W.sponsorFile + ': ' + (cat.fees.indexOf('sponsor_file') >= 0 ? (r.sponsorFileCharged ? W.fileRequired : W.fileExists) : nb ? (st.file ? W.fileReview : W.fileExists) : W.notAsked));
  Lm.push(W.deposit + ': ' + (cat.fees.indexOf('dependent_deposit') >= 0 ? (r.depositFils > 0 ? fillText(W.depositYes, { amount: R.aedFils(r.depositFils) }) : W.depositNo) : W.notAsked));
  Lm.push(W.estimate + ': ' + R.aedFils(r.governmentFils), '', W.ending);
  return Lm.join('\n');
 }
 let wasDone = false, touched = false;
 function render(){
  const ord = order(), cur = current(), rd = routeDef();
  if (!cur && ((rd && rd.dubaiOnly) || (st.emirate === 'dubai' && cfg.dubai && rd && rd.dubai))) return toDubai();
  inDubai = false;
  const r = cur ? null : P.runEstimate(input());
  const done = ord.filter(k => answered(k) && k !== cur).length;
  const chips = ord.filter(k => k !== cur && answered(k)).map(k => ({ k, t: answerText(k) }));
  let body;
  if (cur) body = stepHead(ord.indexOf(cur) + 1, ord.length, { title: titleOf(cur), help: cur === 'route' ? text.routeHelp : cur === 'people' ? (isPrincipal() ? PE.principalHelp : isNewbornCat() ? PE.newbornHelp : PE.help) : cur === 'file' ? (isNewbornCat() ? Q.fileNewborn : Q.file).help : cur === 'deposit' ? (st.app === 'renewal' ? Q.depositRenewal : Q.deposit).help : Q[cur].help }) + stepBody(cur);
  else if (st.emirate === 'dubai') body = quoteHTML('dubai');
  else if (r.status === 'quote') body = quoteHTML(r.reason);
  else body = resultHTML(r);
  host.innerHTML = frameHTML({ title: text.title, badge: text.badge || RC.steps.live, close: opts.onClose, pct: Math.round((cur ? done : ord.length) / ord.length * 100), chips, body, back: cur && ord.indexOf(cur) > 0 ? 1 : 0, consultText: text.consultText, consultLink: text.consultLink, consultMsg });
  if (!cur && !wasDone && touched) resultModal({ title: text.title, badge: text.badge || RC.steps.live, body, consultText: text.consultText, consultLink: text.consultLink, consultMsg, handler: onRes });
  wasDone = !cur;
 }
 function toDubai(){
  inDubai = true;
  const rd = routeDef(), detail = Object.assign({}, rd.dubai || {});
  if (cfg.dubai === 'family') { if (st.newborn) detail.relative = 'newborn'; else if (initial && initial.relative) detail.relative = initial.relative; if (st.app) detail.app = st.app === 'renewal' ? 'renew' : 'new'; }
  const pre = []; if (cfg.routes.length > 1) pre.push({ k: 'route', t: routeText(st.route), pre: 1 }); if (!rd.dubaiOnly) pre.push({ k: 'emirate', t: emirateText('dubai'), pre: 1 });
  StepCalc(host, M.dubai[cfg.dubai], detail, Object.assign({}, opts, { preChips: pre, onLeave: k => { if (k === 'route' || rd.dubaiOnly) { st.route = cfg.routes.length > 1 ? undefined : st.route; st.emirate = undefined; } else st.emirate = undefined; st.editing = null; host.replaceWith(host = host.cloneNode(false)); bind(); render(); } }));
 }
 function bind(){
 host.addEventListener('click', onRes); bindTail();
 }
 function onRes(ev){
  if (inDubai) return;
  const t = ev.target.closest('button'); if (!t) return;
  const inModal = FVC_MODAL && FVC_MODAL.contains(t);
  if (!inModal && !host.contains(t)) return;
  touched = true;
  if (inModal && (t.dataset.act === 'edit' || t.dataset.act === 'restart')) closeResultModal();
  if (t.dataset.k) { const k = t.dataset.k, v = t.dataset.id;
   if (k === 'route') { if (st.route !== v) { st.emirate = undefined; st.file = undefined; st.deposit = undefined; st.peopleOk = false; } st.route = v; }
   else if (k === 'emirate') st.emirate = v;
   else if (k === 'app') { if (st.app !== v) { st.file = undefined; st.deposit = undefined; st.peopleOk = false; } st.app = v; if (isPrincipal()) st.people = st.people.slice(0, 1); }
   else if (k === 'file') st.file = v === 'true';
   else if (k === 'deposit') st.deposit = v === 'true';
   st.editing = null; render(); top(); return; }
  if (t.dataset.pf) { const p = st.people[+t.dataset.pi], f = t.dataset.pf; p[f] = f === 'attest' ? t.dataset.v === 'true' : t.dataset.v; st.peopleOk = false; render(); return; }
  if (t.dataset.rm) { st.people.splice(+t.dataset.rm, 1); render(); return; }
  if (t.dataset.edit) { st.editing = t.dataset.edit; if (st.editing === 'people') st.peopleOk = false; render(); top(); return; }
  const act = t.dataset.act;
  if (act === 'close') opts.onClose();
  else if (act === 'add') { st.people.push(blank()); render(); }
  else if (act === 'people') { st.peopleOk = true; st.editing = null; render(); top(); }
  else if (act === 'back') { const ord = order(), i = ord.indexOf(current()); st.editing = i > 0 ? ord[i - 1] : null; if (st.editing === 'people') st.peopleOk = false; render(); }
  else if (act === 'edit') { const ord = order(); st.editing = ord[ord.length - 1]; if (st.editing === 'people') st.peopleOk = false; render(); }
  else if (act === 'restart') { fresh(); render(); top(); }
  else if (act === 'pdf' || act === 'share' || act === 'copy') { const r = P.runEstimate(input()); if (r.status !== 'ok') return; const msg = waMsg(r);
   if (act === 'copy') copyText(msg, t); else if (act === 'share') shareText(RC.categories[r.category], msg, t);
   else { const nb = R.CATEGORIES[r.priceCategory].applicant === 'newborn';
    const groups = r.applicants.map((ap, i) => ({ title: appName(i, nb) + (ap.age != null ? ' (' + fillText(RR.age, { age: ap.age }) + ')' : ''), count: 1, lines: ap.lines.map(l => ({ name: L[l.code], text: R.aedFils(l.fils) })) })).concat(r.sponsorFileCharged ? [{ title: RR.sponsorTitle, count: 1, lines: [{ name: L.sponsor_file, text: R.aedFils(r.sponsorFileFils) }] }] : []);
    printReceipt({ title: RC.categories[r.category] + ' · ' + emirateText(r.emirate), summary: [fillText(RR.years, { years: R.CATEGORIES[r.priceCategory].validityYears }), r.application === 'renewal' ? RR.renewal : RR.newApp], groups, totalLabel: RR.government, totalText: R.aedFils(r.governmentFils), extra: r.depositFils > 0 ? '<p>' + esc(RR.depositTitle) + ': ' + esc(R.aedFils(r.depositFils)) + '</p>' : '', notes: r.flags.map(f => RC.notes[f]).filter(Boolean).concat(RR.wording), notIncluded: [RR.insurance + ': ' + RR.insuranceValue, RR.service + ': ' + RR.serviceValue], notIncludedTitle: RR.pendingTitle }); } }
 }
 function bindTail(){
 let tmr;
 host.addEventListener('input', ev => { if (inDubai) return; const t = ev.target; if (!t.dataset || t.dataset.pin !== 'age') return;
  st.people[+t.dataset.pi].age = t.value; st.peopleOk = false;
  clearTimeout(tmr); tmr = setTimeout(() => { const i = t.dataset.pi, pos = t.value.length; render(); const n = host.querySelector('input[data-pin="age"][data-pi="' + i + '"]'); if (n) { n.focus(); try { n.setSelectionRange(pos, pos); } catch (e) {} } }, 350); });
 host.addEventListener('change', ev => { if (inDubai) return; const t = ev.target; if (!t.dataset || !t.dataset.pin || t.dataset.pin === 'age') return;
  if (t.dataset.pin === 'date') st.date = t.value || R.dubaiToday();
  else { const p = st.people[+t.dataset.pi]; p.dob = t.value; if (t.value) p.age = ''; }
  st.peopleOk = false; render(); });
 }
 function top(){ const b = host.querySelector('.fvc-body'); if (b) b.scrollTop = 0; if (opts.noScroll) return; const rr = host.getBoundingClientRect(); if (rr.top < 0) host.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
 fresh(); bind(); render();
 return {};
}
/* ---------------------------------------------------------------- where each calculator goes */
(function(){ if (document.querySelector('link[data-fvc]')) return; const me = document.currentScript || document.querySelector('script[src*="/blc/fvc.js"]'); const v = me && /[?&]v=([^&]+)/.exec(me.src); const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = '/blc/fvc.css' + (v ? '?v=' + v[1] : ''); l.setAttribute('data-fvc', ''); document.head.appendChild(l); })();
const PAGE_MAP = [
 [/\/golden-visa\/abu-dhabi-golden-visa\/$/, 'res:adgolden'],
 [/\/golden-visa\/(rak-golden-visa|ras-al-khaimah-property-golden-visa)\/$/, 'res:rakgolden'],
 [/\/golden-visa\/(property-golden-visa|property-visa|five-year-retirement-visa|property-investor-visa)\/$|\/(resale-property-golden-visa-dubai|uae-golden-visa-off-plan[^/]*|hotel-apartments-golden-visa-uae)\/$/, 'property'],
 [/\/(uae-golden-visa-for-dependents|golden-visa-for-dependents[^/]*)\/$/, 'res:familygolden'],
 [/\/golden-visa\/(dubai-golden-visa\/)?$|\/(golden-residency-uae|golden-visa-[^/]+|uae-golden-visa-[^/]+|renewal-of-golden-visa-uae|outstanding-student-golden-visa|uae-cultural-creative-visa|golden-visa-cost-calculator)\/$/, 'res:golden'],
 [/\/services\/(dependent-and-family-visas|marriage-and-birth-certificate-attestation)\/$|\/uae-family-visa-sponsorship\/$/, 'res:family'],
 [/\/services\/investor-and-partner-visa\/$/, 'investor'],
 [/\/services\/domestic-worker-visa-uae\/$/, 'maid'],
 [/\/services\/virtual-work-visa-uae\/$/, 'virtualwork'],
 [/\/services\/(employment-visas|visa-renewal-and-cancellation|job-seeker-visa-uae)\/$/, 'employment'],
 [/\/services\/labor-and-immigration-services\/$/, 'tasheel'],
 [/\/services\/involuntary-loss-of-employment-iloe\/$/, 'iloe'],
 [/\/services\/emirates-id-and-medical-typing\/$/, 'emiratesid'],
 [/\/services\/medical-fitness-test-uae\/$/, 'medical'],
 [/\/services\/vip-medical-emirates-id\/$/, 'medical', { speed: 'vip' }],
 [/\/services\/spouse-visa-uae\/$/, 'res:family', { relative: 'spouse' }],
 [/\/services\/child-visa-uae\/$/, 'res:family', { relative: 'child' }],
 [/\/services\/parent-visa-uae\/$/, 'res:family', { relative: 'parents' }],
 [/\/services\/golden-visa-for-newborns\/$/, 'res:newborn', { sponsor: 'golden' }],
 [/\/services\/newborn-baby-visa-uae\/$/, 'res:newborn'],
 [/\/services\/uae-residence-visa\/$/, 'res:family'],
 [/\/services\/change-of-status-uae\/$/, 'res:family'],
 [/\/services\/dld-trustee-services\/$/, 'dld'],
 [/\/services\/mortgage-registration-release\/$/, 'dld', { type: 'mortgage' }],
 [/\/services\/property-valuation-revaluation\/$|\/property-valuation-golden-visa-uae\/$/, 'revaluation'],
 [/\/gift-hiba-transfer-dubai\/$/, 'dld', { type: 'gift' }],
 [/\/uae-driving-license-with-golden-visa-uae\/$/, 'driving']
];
const CALCS = [
 { id: 'res:family', icon: 'parents', label: 'Family Visa', note: 'Spouse, children, parents, newborn' },
 { id: 'res:golden', icon: 'crown', label: 'Golden Visa', note: '10-year residency, all routes' },
 { id: 'property', icon: 'landmark', label: 'Property Visa', note: 'Golden, retirement or 2-year' },
 { id: 'investor', icon: 'trend', label: 'Investor / Partner Visa', note: 'Dubai mainland company' },
 { id: 'res:newborn', icon: 'newborn', label: 'Newborn Visa', note: 'Baby born in the UAE' },
 { id: 'employment', icon: 'briefcase', label: 'Employment Visa', note: 'New visa, renewal, permit, cancellation' },
 { id: 'maid', icon: 'hand', label: 'Maid Visa', note: 'Tadbeer or direct sponsorship' },
 { id: 'virtualwork', icon: 'building2', label: 'Virtual Work Visa', note: 'Remote work, 1 year' },
 { id: 'emiratesid', icon: 'idcard', label: 'Emirates ID', note: 'New card or renewal' },
 { id: 'medical', icon: 'steth', label: 'Medical Fitness Test', note: 'Standard or VIP' },
 { id: 'iloe', icon: 'shield', label: 'ILOE Insurance', note: 'Premium, VAT and fines' },
 { id: 'tasheel', icon: 'badge', label: 'MOHRE / Tasheel', note: 'Labour transactions' },
 { id: 'tawjeeh', icon: 'userplus', label: 'Tawjeeh', note: 'Worker orientation' },
 { id: 'dld', icon: 'swap', label: 'DLD Transfer Fees', note: 'Sale, gift, mortgage' },
 { id: 'revaluation', icon: 'home', label: 'Property Valuation', note: 'DLD valuation fee' },
 { id: 'driving', icon: 'grad', label: 'Driving Licence', note: 'Convert or first licence' },
 { id: 'res:adgolden', icon: 'landmark', label: 'Abu Dhabi Golden Visa', note: 'Property investor or family' },
 { id: 'res:rakgolden', icon: 'building', label: 'RAK Golden Visa', note: 'Property investor or family' }
];
function pathNoLang(){ return location.pathname.toLowerCase().replace(/^\/[a-z]{2}(?=\/)/, ''); }
function pageCalc(){ const p = pathNoLang(); const m = PAGE_MAP.find(x => x[0].test(p)); return m ? m[1] : null; }
function pageInit(){ const p = pathNoLang(); const m = PAGE_MAP.find(x => x[0].test(p)); return (m && m[2]) || {}; }
function mountCalc(host, id, initial, opts){
 host.innerHTML = ''; host.classList.add('fvc');
 if (id.indexOf('res:') === 0) return ResCalc(host, id.slice(4), initial, opts);
 return StepCalc(host, M[id], initial, opts);
}
/* the hero's calculator becomes the step calculator (same steps, fees and results as familyvisauae) */
function heroCalc(id){
 const old = document.querySelector('.sh-hero .sh-calc');
 if (!old || old.__fvc) return !!(old && old.__fvc);
 const box = document.createElement('div'); box.className = 'fvc-hero'; box.__fvc = 1;
 old.replaceWith(box); box.__fvc = 1;
 const h = document.createElement('div'); box.appendChild(h);
 mountCalc(h, id, pageInit(), { noScroll: true });
 return true;
}
function section(){
 const id = pageCalc(); if (!id) return;
 if (heroCalc(id)) return;
 if (document.querySelector('.sh-hero') === null && !document.querySelector('.fvc-sec')) {
  /* the hero may still be drawing: try again shortly */
  let n = 0; const t = setInterval(() => { if (heroCalc(id) || ++n > 20) { clearInterval(t); if (!document.querySelector('.fvc-hero')) addSection(id); } }, 150);
  return;
 }
 if (document.querySelector('.sh-hero')) { let n = 0; const t = setInterval(() => { if (heroCalc(id) || ++n > 20) { clearInterval(t); if (!document.querySelector('.fvc-hero')) addSection(id); } }, 150); return; }
 addSection(id);
}
function addSection(id){
 if (document.querySelector('.fvc-sec')) return;
 const hero = document.querySelector('section.sh-hero') || (document.querySelector('h1') && document.querySelector('h1').closest('section'));
 if (!hero) return;
 const res = id.indexOf('res:') === 0, S = RC.section;
 const sec = document.createElement('section'); sec.className = 'fvc-sec'; sec.id = 'cost-calculator';
 const pts = T('home.json').calculator.points;
 sec.innerHTML = '<div class="fvc-wrap"><div class="fvc-side"><span class="fvc-eyebrow">' + esc(res ? S.eyebrow : SC.eyebrow) + '</span><h2>' + esc(res ? S.headingBefore : SC.headingBefore) + '<em>' + esc(res ? S.headingHighlight : SC.headingHighlight) + '</em></h2><p>' + esc(res ? S.text : SC.text) + '</p><ul>' + ['Every government fee shown line by line', 'Prices update for each emirate and option', 'Send it on WhatsApp, save a PDF or share it'].map(t => '<li>' + ico('check', 16) + '<span>' + esc(t) + '</span></li>').join('') + '</ul><p class="fvc-small">' + esc(T('home.json').calculator.note) + '</p></div><div class="fvc-card"></div></div>';
 hero.parentNode.insertBefore(sec, hero.nextSibling);
 mountCalc(sec.querySelector('.fvc-card'), id, pageInit(), {});
}
/* the sticky panel on the right: choose a service, then the same calculator */
function dock(body){
 const pc = pageCalc();
 let h = '<div class="fvc-pick"><span class="fvc-stepn">' + esc(SC.eyebrow) + '</span><h4>' + esc(SC.serviceStep) + '</h4><div class="fvc-rows">' + CALCS.map(c => '<button type="button" class="fvc-row1" data-calc="' + c.id + '"><span class="fvc-oi">' + ico(c.icon, 20) + '</span><span class="fvc-ot"><b>' + esc(c.label) + '</b><small>' + esc(c.note) + '</small></span><span class="fvc-chev">' + ico('chev', 16) + '</span></button>').join('') + '<a class="fvc-row1" href="/business-setup-cost-calculator-dubai/"><span class="fvc-oi">' + ico('building2', 20) + '</span><span class="fvc-ot"><b>Company Setup</b><small>Licence, visas and add-ons planner</small></span><span class="fvc-chev">' + ico('chev', 16) + '</span></a></div></div><div class="fvc-dockcalc"></div>';
 body.innerHTML = h;
 const host = body.querySelector('.fvc-dockcalc'), pick = body.querySelector('.fvc-pick');
 function choose(id, init){ pick.hidden = true; host.hidden = false; host.innerHTML = '<button type="button" class="fvc-back fvc-other">' + ico('back', 14) + esc(SC.serviceStep) + '</button><div class="fvc-dh"></div>'; mountCalc(host.querySelector('.fvc-dh'), id, init || {}, { noScroll: true }); }
 body.addEventListener('click', ev => { const t = ev.target.closest('[data-calc],.fvc-other'); if (!t) return; if (t.dataset.calc) choose(t.dataset.calc); else { pick.hidden = false; host.hidden = true; } });
 if (pc) choose(pc, pageInit()); else host.hidden = true;
}
window.FVC = { M, StepCalc, ResCalc, mountCalc, dock, pageCalc };
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', section); else section();
})();
