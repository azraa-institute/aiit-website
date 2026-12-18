/**
 * The real Symbiosis Institute of Technology interns on file as of
 * 2026-12-18, read directly from each offer letter in
 * `internship/symbiosis international university/*` (not invented) --
 * see prisma/seed.ts for how each row is signed and upserted.
 */
export interface InternSeed {
  referenceNumber: string;
  fullName: string;
  email: string;
  position: string;
  university: string;
  location: string;
  supervisorName: string;
  offerDate: string;
  startDate: string;
  endDate: string;
}

export const INTERNS: InternSeed[] = [
  {
    referenceNumber: 'AZRAA/HR/INTERN/2026/014',
    fullName: 'Mahmoud Al-Aidaros',
    email: 'mahm777d@gmail.com',
    position: 'Technology Intern (Web Development)',
    university: 'Symbiosis Institute of Technology',
    location: 'Pune, Maharashtra, India',
    supervisorName: 'Mr. Godcares Chibuokem Ndubuisi',
    offerDate: '2026-12-08',
    startDate: '2027-01-05',
    endDate: '2027-07-04',
  },
  {
    referenceNumber: 'AZRAA/HR/INTERN/2026/015',
    fullName: 'Babaoucarr Sonko',
    email: 'baboucarrsonko599@gmail.com',
    position: 'Technology Intern, Cybersecurity & Application Security',
    university: 'Symbiosis Institute of Technology',
    location: 'Pune, Maharashtra, India',
    supervisorName: 'Mr. Godcares Chibuokem Ndubuisi',
    offerDate: '2026-12-18',
    startDate: '2027-01-12',
    endDate: '2027-07-11',
  },
  {
    referenceNumber: 'AZRAA/HR/INTERN/2026/016',
    fullName: 'Jay Vyanel Fadonougbo',
    email: 'jayvyanelfad@gmail.com',
    position: 'Technology Intern, AI & Automation (Web Development)',
    university: 'Symbiosis Institute of Technology',
    location: 'Pune, Maharashtra, India',
    supervisorName: 'Mr. Godcares Chibuokem Ndubuisi',
    offerDate: '2026-12-18',
    startDate: '2027-01-12',
    endDate: '2027-07-11',
  },
  {
    referenceNumber: 'AZRAA/HR/INTERN/2026/017',
    fullName: 'John Akushie',
    email: 'Johnnycisco490@gmail.com',
    position: 'Technology Intern, Web Development & Data Analytics',
    university: 'Symbiosis Institute of Technology',
    location: 'Pune, Maharashtra, India',
    supervisorName: 'Mr. Godcares Chibuokem Ndubuisi',
    offerDate: '2026-12-18',
    startDate: '2027-01-12',
    endDate: '2027-07-11',
  },
];
