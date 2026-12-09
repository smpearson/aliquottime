// The "Get started" questionnaire (start.html): what a core tells us before we meet to
// set aliquotTime up for it. tools/build.mjs writes start.html from this file, and
// start.js turns it into one screen per section.
//
// Question types: text, email, textarea, single (pick one), multi (pick any),
// table (rows of short answers). `other: true` adds an Other choice with a box to type in.
// `show` hides a question or a section until an earlier answer matches:
//   { q: 'id', any: ['value', ...] }   or   { q: 'id', not: ['value', ...] }
// `talk` on a choice (or on a question, for any answer) becomes a line in the
// "To go over when we meet" list in the summary email and notes doc. {a} is the answer.

// Where answers are sent: the Apps Script web app that saves them and emails the summary.
export const ENDPOINT = 'https://script.google.com/macros/s/AKfycbwJzthr9kj-FfTGAcThgSJutZ4JM7etpYXLU_NEW9RjkSsO5wQPuMQhE-SxhOYDO2uY/exec';

export const INTRO = {
  title: 'Set up aliquotTime for your core',
  sub: 'Tell us how your core runs today, and we will come to the first meeting ready to set it up with you.',
  minutes: 'About 10 to 15 minutes',
  points: [
    'Skip anything you are not sure about. We will go through it together when we meet.',
    'Your answers save on this device as you go, so you can stop and come back.',
    'You will see everything on one page before you send it.',
  ],
  privacy: 'Your answers are used only to plan your setup and are not shared.',
};



export const SECTIONS = [
  {
    id: 'you',
    title: 'About you',
    intro: 'So we know who to follow up with.',
    questions: [
      { id: 'name', type: 'text', label: 'Your name', required: true, autocomplete: 'name' },
      { id: 'email', type: 'email', label: 'Your work email', required: true, autocomplete: 'email' },
      { id: 'role', type: 'single', label: 'Your role', other: true, options: ['Core director or manager', 'Staff scientist or operator', 'Lab manager', 'Faculty or PI', 'Finance or administration', 'IT'] },
      { id: 'org', type: 'text', label: 'Your organization', required: true, placeholder: 'University, institute or company', autocomplete: 'organization' },
      { id: 'orgType', type: 'single', label: 'What kind of organization is it?', other: true, options: ['University or college', 'Research institute or nonprofit', 'Hospital or medical center', 'Company', 'Government lab'] },
    ],
  },
  {
    id: 'core',
    title: 'Your core',
    intro: 'The size and shape of the core.',
    questions: [
      { id: 'coreName', type: 'text', label: 'Core name', required: true, placeholder: 'For example, Flow Cytometry Core' },
      { id: 'coreTypes', type: 'multi', label: 'What kind of core is it?', help: 'Pick all that apply.', other: true, options: ['Flow cytometry', 'Genomics and sequencing', 'Single-cell', 'Spatial biology', 'Light microscopy and imaging', 'Electron microscopy or cryo-EM', 'Mass spectrometry and proteomics', 'Metabolomics', 'Histology and pathology', 'Bioinformatics', 'Structural biology', 'Antibody or protein production', 'Animal imaging', 'CRISPR and screening', 'Shared equipment'] },
      { id: 'instrumentCount', type: 'single', label: 'About how many instruments or services can users book or request?', options: ['1 to 5', '6 to 15', '16 to 40', 'More than 40'] },
      { id: 'userCount', type: 'single', label: 'About how many users a year?', options: ['Fewer than 50', '50 to 200', '200 to 500', 'More than 500'] },
      { id: 'staffCount', type: 'single', label: 'How many staff run the core?', options: ['Just me', '2 to 3', '4 to 10', 'More than 10'] },
      { id: 'userKinds', type: 'multi', label: 'Who uses the core?', options: [
        'Labs in our organization',
        { v: 'Users from other universities or institutes', talk: 'Outside academic users: how they get accounts and how they pay.' },
        { v: 'Companies', talk: 'Company users: accounts, agreements, invoices and their rate.' },
      ] },
      { id: 'places', type: 'single', label: 'Where is the core?', options: ['One room', 'Several rooms', { v: 'Several buildings or campuses', talk: 'Several sites: whether each one has its own hours, calendars and staff.' }] },
    ],
  },
  {
    id: 'services',
    title: 'What users book or request',
    intro: 'Instrument time, staff-run work, or both.',
    questions: [
      { id: 'modes', type: 'multi', label: 'What do users do with the core?', help: 'Pick all that apply.', options: [
        'Book an instrument and run it themselves',
        { v: 'Book an instrument with staff help', talk: 'Assisted sessions: which instruments, and how staff time is charged.' },
        { v: 'Drop off samples for staff to run', talk: 'Drop-off work: the steps from a request to results.' },
        { v: 'Ask for a project or consultation', talk: 'Projects and consultations: how they are scoped and quoted.' },
        'Book a training session',
        'Book a room, bench or computer',
        { v: 'Borrow equipment', talk: 'Lending equipment: how it goes out and comes back.' },
      ] },
      { id: 'instruments', type: 'table', label: 'Your main instruments or services', help: 'Add as many as you like. A rough list is fine.', addLabel: 'Add another', cols: [
        { label: 'Name', placeholder: 'Instrument or service' },
        { label: 'Kind', placeholder: 'For example, sorter' },
        { label: 'How it is used', options: ['Self-service', 'Assisted', 'Staff-run', 'Drop-off', 'A mix'] },
        { label: 'Charged by', options: ['Hour', 'Sample', 'Run', 'Not charged', 'Other'] },
      ] },
      { id: 'minBooking', type: 'single', label: 'What is the shortest booking?', other: true, options: ['15 minutes', '30 minutes', '1 hour', 'Half a day', 'A whole day'] },
      { id: 'buffers', type: 'single', label: 'Do instruments need time between users?', options: ['No', { v: 'Yes, setup or cleaning time', talk: 'Time between bookings: how long, and on which instruments.' }, { v: 'It depends on the instrument', talk: 'Time between bookings: how long, and on which instruments.' }] },
      { id: 'overhead', type: 'multi', label: 'Is there instrument time that is not a user’s own run?', help: 'This time can be kept off the calendar or charged automatically.', options: [
        { v: 'Daily startup or QC', talk: 'Startup and QC time: who does it and whether it is charged.' },
        { v: 'Shutdown or cleaning cycles', talk: 'Shutdown and cleaning time: who does it and whether it is charged.' },
        { v: 'Cleaning after biohazard samples', talk: 'Cleaning after biohazard samples: how long it takes and who pays.' },
        'Regular maintenance or calibration',
        'None of these',
      ] },
      { id: 'linked', type: 'single', label: 'Do some bookings need more than one thing at once?', help: 'For example, an instrument with a room or a staff member.', options: [{ v: 'Yes', talk: 'Linked bookings: which instruments, rooms or staff go together.' }, 'No'] },
    ],
  },
  {
    id: 'booking',
    title: 'How booking works today',
    intro: 'The tools and rules you use now.',
    questions: [
      { id: 'currentTools', type: 'multi', label: 'What do you use today to take bookings or requests?', other: true, talk: 'Moving over from {a}: what to bring across and what to leave.', options: ['Google Calendar', 'Outlook or Microsoft calendars', 'iLab', 'PPMS', 'FOM', 'Calpendo', 'QReserve', 'Infinity X', 'A spreadsheet', 'A paper sign-up sheet', 'Email, Slack or Teams messages'] },
      { id: 'rules', type: 'multi', label: 'Which booking rules do you use?', help: 'Pick all that apply.', options: [
        'Longest booking allowed',
        'How far ahead users can book',
        { v: 'Approval for some bookings', talk: 'Which bookings need approval, and who approves them.' },
        { v: 'Limits on hours per lab or user', talk: 'Hour limits: per lab or per user, and per week or month.' },
        { v: 'Priority for some groups', talk: 'Priority booking: which groups and how it works.' },
        'Repeating weekly bookings',
        'A waitlist when an instrument is full',
        'A cancellation deadline',
        { v: 'Charges for late cancellations or no-shows', talk: 'Late cancellation and no-show charges: the deadline and the amount.' },
        'Holidays and closures',
        'Different rules for evenings and weekends',
        { v: 'Core staff can move or bump bookings with notice', talk: 'Bumping: when core staff can move a booking, and how much notice users get.' },
        'Time held for maintenance or QC',
      ] },
      { id: 'afterHours', type: 'single', label: 'Can users book evenings and weekends?', options: ['No', 'Yes, any trained user', { v: 'Yes, with extra training or approval', talk: 'After-hours access: the extra training or approval it needs.' }, { v: 'Yes, with a second person present', talk: 'After-hours access: how the second person is recorded.' }] },
      { id: 'checkIn', type: 'single', label: 'Do users check in when they arrive?', options: ['No', 'Yes, in a logbook', 'Yes, on the instrument computer', 'Yes, another way'] },
      { id: 'bookingChange', type: 'textarea', label: 'What would you change about how booking works today?', talk: 'What they would change about booking: {a}' },
    ],
  },
  {
    id: 'service',
    title: 'Samples and service work',
    intro: 'For work your staff run for users.',
    show: { q: 'modes', any: ['Drop off samples for staff to run', 'Ask for a project or consultation'] },
    questions: [
      { id: 'intake', type: 'multi', label: 'How do requests come in?', other: true, options: ['An online form', 'Email', 'A ticket system', 'A LIMS', 'A spreadsheet', 'In person'] },
      { id: 'perRequest', type: 'multi', label: 'What does a request need before work starts?', options: [
        { v: 'A sample sheet with a row per sample', talk: 'Sample sheets: the columns they need and the checks on them.' },
        'A plate layout',
        { v: 'A price quote the user approves', talk: 'Quotes: who writes them, who approves them, and when they expire.' },
        'Approval from the PI or lab manager',
        { v: 'Biosafety, IRB or animal protocol approval', talk: 'Safety and protocol approvals: which requests need them.' },
        'A meeting or consultation first',
        'A minimum number of samples',
      ] },
      { id: 'grouping', type: 'multi', label: 'How is the work scheduled?', options: [
        'As samples arrive',
        { v: 'Batched until a run is full', talk: 'Batching: how a lane, flow cell, chip or plate is filled, and who pays for empty space.' },
        'On set run days',
        'By drop-off appointment',
        { v: 'A weekly drop-off cutoff', talk: 'Drop-off cutoffs: the day and time, and what happens to late samples.' },
      ] },
      { id: 'fixRate', type: 'single', label: 'How often do requests need fixing before work can start?', options: ['Rarely', 'Sometimes', { v: 'Often', talk: 'Requests that need fixing: the most common mistakes, so the form can catch them.' }] },
      { id: 'handoff', type: 'single', label: 'Does some work pass on to another core or team?', help: 'For example, samples prepared here and sequenced somewhere else.', options: [{ v: 'Yes', talk: 'Hand-offs to other cores: what passes between them and who charges for what.' }, 'No'] },
      { id: 'tracking', type: 'multi', label: 'What do you track for each request?', options: ['A status users can see', 'An expected finish date', 'When samples are dropped off', 'Sample barcodes or labels', 'Where samples are stored', 'A QC report'] },
      { id: 'delivery', type: 'multi', label: 'How do results go back to users?', other: true, options: ['A shared drive or server', 'A cloud bucket or vendor cloud', 'Globus or another transfer tool', 'Email', 'A download link', 'Pickup in person'] },
      { id: 'retention', type: 'single', label: 'How long do you keep users’ data?', options: ['Less than 30 days', '30 to 90 days', 'Up to a year', 'More than a year', 'We do not keep it', 'Not sure'] },
    ],
  },
  {
    id: 'training',
    title: 'Training and access',
    intro: 'What users need before they can book.',
    questions: [
      { id: 'trainingNeeded', type: 'single', label: 'Do users need training before they book?', options: ['No', 'Yes, for some instruments', 'Yes, for every instrument'] },
      { id: 'trainingKinds', type: 'multi', label: 'What does training include?', show: { q: 'trainingNeeded', not: ['No'] }, other: true, options: ['An online course', 'In-person training', 'A hands-on sign-off', 'A number of assisted sessions', 'Safety training, such as biosafety or lasers', 'A quiz or exam', 'A yearly refresher'] },
      { id: 'levels', type: 'single', label: 'How many access levels are there?', options: ['One, trained or not', 'Two, assisted and then on their own', { v: 'Several', talk: 'Access levels: each level and what it unlocks.' }] },
      { id: 'trainingTracked', type: 'single', label: 'Where is training tracked today?', other: true, options: ['An online training platform', 'A spreadsheet', 'Our booking system', 'On paper', 'It is not tracked'] },
      { id: 'expiry', type: 'multi', label: 'Does access ever expire?', options: ['No', { v: 'After a stretch without use', talk: 'Access that lapses: after how long, and how users get it back.' }, 'Every year', 'When safety training expires'] },
      { id: 'approver', type: 'multi', label: 'Who approves access?', options: ['Core staff', 'The user’s PI or lab manager', 'A safety office'] },
    ],
  },
  {
    id: 'billing',
    title: 'Charges and billing',
    intro: 'What is charged, who pays and where the charges go.',
    questions: [
      { id: 'charges', type: 'single', label: 'Does the core charge for its work?', options: ['Yes', 'Only for some things', 'No'] },
      { id: 'chargedFor', type: 'multi', label: 'What is charged?', help: 'Pick all that apply.', show: { q: 'charges', not: ['No'] }, other: true, options: ['Instrument hours', 'Staff or assisted hours', 'Per sample', 'Per run, lane, flow cell or chip', 'Consumables and kits', 'Setup or cleaning fees', 'Training', 'Data storage', 'Analysis hours', 'Compute hours', 'Per day, such as per cage per day', 'Late cancellations or no-shows'] },
      { id: 'rates', type: 'multi', label: 'How do rates differ?', show: { q: 'charges', not: ['No'] }, options: [
        'One rate for everyone',
        'Internal, outside academic and company rates',
        'Lower rates for some groups',
        'Different rates for each instrument',
        'Lower rates for evenings or weekends',
        'Discounts or caps for heavy use',
        { v: 'Prepaid hours or packages', talk: 'Prepaid hours: how they are bought and used up.' },
        'A minimum charge',
      ] },
      { id: 'payWith', type: 'multi', label: 'How do users pay?', show: { q: 'charges', not: ['No'] }, other: true, options: [
        'A cost center or chart string',
        { v: 'A grant or fund number', talk: 'Grants: whether end dates or balances need checking before a booking.' },
        { v: 'A purchase order', talk: 'Purchase orders: how the balance and expiry are tracked.' },
        { v: 'A credit card', talk: 'Card payments: who takes them and when.' },
        'An invoice',
        'A prepaid account',
        { v: 'A voucher or pilot award', talk: 'Vouchers or pilot awards: the cap, which cores they cover and the spend-by date.' },
      ] },
      { id: 'fundChecks', type: 'multi', label: 'What do you check before an account is charged?', show: { q: 'charges', not: ['No'] }, options: [
        { v: 'That it is still open', talk: 'Account end dates: warnings before an account closes, and what happens after.' },
        { v: 'That it has enough money left', talk: 'Account balances: where the balance comes from and who sees it.' },
        { v: 'That finance accepts the account number', talk: 'Account checks: how finance confirms an account number is valid.' },
        'Nothing',
      ] },
      { id: 'splits', type: 'single', label: 'Do charges ever get split?', show: { q: 'charges', not: ['No'] }, options: [
        'No',
        { v: 'Yes, one booking across several cost centers or grants', talk: 'Split charges: by percent, by sample or by user, and who sets the split.' },
        { v: 'Yes, a shared run split between labs', talk: 'Shared runs: how the cost is divided, for example by lane, sample or reads.' },
        { v: 'Both', talk: 'Split charges and shared runs: how each is divided and who sets it.' },
      ] },
      { id: 'consumables', type: 'single', label: 'Who supplies consumables and reagents?', options: [
        'The core supplies everything',
        { v: 'Users can bring their own', talk: 'Users bringing their own consumables: which items, and how the charge changes.' },
        { v: 'Users must bring their own', talk: 'Users bringing their own consumables: which items, and what the core checks.' },
        { v: 'It depends on the service', talk: 'Consumables by service: what the core supplies and what users bring.' },
      ] },
      { id: 'byo', type: 'single', label: 'When users bring their own, what changes?', show: { q: 'consumables', any: ['Users can bring their own', 'It depends on the service'] }, other: true, options: ['That item is not charged', 'A lower rate', 'Nothing changes'] },
      { id: 'stock', type: 'single', label: 'How do you track consumable stock?', options: ['We do not', 'A spreadsheet', 'An inventory system', 'Our booking system'] },
      { id: 'chargeApprovals', type: 'multi', label: 'Who approves charges?', show: { q: 'charges', not: ['No'] }, options: [
        'No approval is needed',
        { v: 'The PI or lab manager approves who can charge their account', talk: 'Account approvals: how a PI or lab manager says who can charge their account.' },
        'The user approves a quote first',
        'Bookings over a set amount need approval',
        { v: 'PIs set spending limits for their lab', talk: 'Spending limits: per lab or per user, and what happens at the limit.' },
      ] },
      { id: 'downtimeCharge', type: 'single', label: 'If an instrument breaks during a booking, what happens to the charge?', show: { q: 'charges', not: ['No'] }, options: ['It is not charged', { v: 'A manager decides', talk: 'Charges when an instrument breaks: who decides, and how it is recorded.' }, 'It is still charged', 'Not sure'] },
      { id: 'cadence', type: 'single', label: 'How often do you bill?', show: { q: 'charges', not: ['No'] }, other: true, options: ['Monthly', 'Quarterly', 'When each job is done'] },
      { id: 'finance', type: 'multi', label: 'Where do the charges go?', show: { q: 'charges', not: ['No'] }, other: true, help: 'If it goes straight into a finance system, name it under Other.', talk: 'The finance export: where it goes ({a}) and the columns finance needs.', options: ['A file finance uploads', 'Invoices we send', 'Straight into a finance system'] },
      { id: 'review', type: 'multi', label: 'What happens before charges go out?', show: { q: 'charges', not: ['No'] }, options: ['We check every charge', 'Labs get a statement to check', { v: 'Charges lock on a set day each month', talk: 'Month close: the day charges lock, and how late changes are handled.' }, { v: 'Corrections are made after the month closes', talk: 'Corrections after the month closes: how they are made and recorded.' }] },
    ],
  },
  {
    id: 'people',
    title: 'Users and sign-in',
    intro: 'Accounts, labs and who can do what.',
    questions: [
      { id: 'signIn', type: 'single', label: 'How do users sign in to your organization’s apps?', other: true, talk: 'Sign-in with {a}: what IT needs to approve.', options: ['Google', 'Microsoft', 'Another single sign-on', 'Not sure'] },
      { id: 'outsideAccounts', type: 'single', label: 'Do outside users need accounts?', options: [{ v: 'Yes', talk: 'Accounts for outside users: how they sign in.' }, 'No'] },
      { id: 'outsideNeeds', type: 'multi', label: 'What do outside users need before they can book?', show: { q: 'outsideAccounts', any: ['Yes'] }, other: true, options: [
        { v: 'A signed user agreement', talk: 'Outside user paperwork: which forms, and when they expire.' },
        'Payment set up, such as a PO or card',
        'Proof of insurance',
        'Training',
        'Building access or an escort',
      ] },
      { id: 'groups', type: 'multi', label: 'How are users grouped for billing?', other: true, options: ['By lab or PI', 'By department', 'By company', 'By project or grant'] },
      { id: 'membership', type: 'single', label: 'Who keeps lab membership up to date?', other: true, options: ['PIs or lab managers', 'Core staff', 'It syncs from a directory', 'It is not tracked'] },
      { id: 'roles', type: 'multi', label: 'Which roles do you need?', other: true, options: ['Core admins', 'Staff and operators', 'Trainers', 'PIs or lab managers who approve', { v: 'Users who book for others', talk: 'Booking for others: who can book on behalf of whom.' }, 'Finance', 'Leadership who see reports', 'IT'] },
    ],
  },
  {
    id: 'ops',
    title: 'Instruments, reports and messages',
    intro: 'Keeping instruments running and everyone informed.',
    questions: [
      { id: 'maintenance', type: 'multi', label: 'What do you keep track of for instruments?', options: [
        { v: 'Service contracts and renewal dates', talk: 'Service contracts: which instruments, and when each one renews.' },
        'Maintenance visits',
        'Downtime',
        'Problems users report',
        'A logbook for each instrument',
        { v: 'A checklist before or after use', talk: 'Checklists: what users confirm before or after a run.' },
      ] },
      { id: 'whenDown', type: 'multi', label: 'When an instrument goes down, what should happen?', options: [
        { v: 'Stop new bookings on it', talk: 'Instrument down: stopping bookings, telling booked users, and telling them when it is back.' },
        { v: 'Tell users who have it booked', talk: 'Instrument down: stopping bookings, telling booked users, and telling them when it is back.' },
        'Tell them when it is working again',
        'Show it on a status board',
      ] },
      { id: 'pcs', type: 'multi', label: 'What happens on the instrument computers?', options: [
        'Users sign in on them',
        { v: 'They keep usage logs', talk: 'Usage logs: which software writes them, to compare with bookings.' },
        { v: 'We would like them locked unless the user has a booking', talk: 'Locking instrument computers: which ones and what they run.' },
        'Nothing special',
      ] },
      { id: 'reports', type: 'multi', label: 'Which reports do you need?', other: true, options: [
        'Instrument use',
        'Use by lab',
        'Revenue and recharge',
        { v: 'Rate review, such as surplus or deficit', talk: 'Rate review: the band the core must stay within, and how often rates are reviewed.' },
        'Training records',
        'An annual core report',
        { v: 'Grant reports, such as for shared instrument grants', talk: 'Grant reports: which ones, and the usage numbers they need.' },
        'User satisfaction',
        { v: 'Publications that used the core', talk: 'Publications: how users tell the core about papers that used it.' },
      ] },
      { id: 'notify', type: 'multi', label: 'How should users hear from the core?', options: ['Email', 'Slack', 'Microsoft Teams', 'Text message', 'In the app'] },
    ],
  },
  {
    id: 'setup',
    title: 'Getting set up',
    intro: 'Timing, the look and how we meet.',
    questions: [
      { id: 'calendars', type: 'single', label: 'Where should bookings live?', options: ['Google Calendar', { v: 'Microsoft Outlook', talk: 'Bookings in Microsoft Outlook: what that needs.' }, { v: 'In aliquotTime only', talk: 'Bookings kept in aliquotTime only, without an outside calendar.' }, 'Not sure'] },
      { id: 'look', type: 'single', label: 'How should it look?', options: [{ v: 'Our own logo and colors', talk: 'Their logo and colors.' }, 'The aliquotTime look is fine', 'Decide later'] },
      { id: 'bringOver', type: 'multi', label: 'What would you bring over?', options: [
        { v: 'Existing bookings', talk: 'Bringing over bookings: from where, and how far back.' },
        { v: 'Users and labs', talk: 'Bringing over users and labs: the file or directory they come from.' },
        { v: 'Training records', talk: 'Bringing over training records: where they are kept now.' },
        { v: 'Rates', talk: 'Bringing over rates: the current rate sheet.' },
        'Nothing, start fresh',
      ] },
      { id: 'timeline', type: 'single', label: 'When would you like to start?', options: ['Just exploring', 'Within a month', 'In 1 to 3 months', 'In 3 to 6 months', 'Later than that'] },
      { id: 'pain', type: 'textarea', label: 'What is the hardest part of running your core today?', talk: 'The hardest part today: {a}' },
      { id: 'mustHaves', type: 'textarea', label: 'Is there anything aliquotTime must do for you?', talk: 'Must-haves: {a}' },
      { id: 'meet', type: 'single', label: 'How would you like to meet?', options: ['In person', 'Video call', 'Either'] },
      { id: 'times', type: 'multi', label: 'Which times work best?', other: true, options: ['Weekdays, 12 to 2', 'Weekdays, 2 to 4', 'Weekdays, 4 to 6'] },
      { id: 'anythingElse', type: 'textarea', label: 'Anything else we should know?' },
    ],
  },
];

// The short "At a glance" list at the top of the summary: [label, question id].
export const GLANCE = [
  ['Organization', 'org'],
  ['Kind of core', 'coreTypes'],
  ['Instruments or services', 'instrumentCount'],
  ['Users a year', 'userCount'],
  ['Staff', 'staffCount'],
  ['Charges', 'charges'],
  ['Uses today', 'currentTools'],
  ['Wants to start', 'timeline'],
];


