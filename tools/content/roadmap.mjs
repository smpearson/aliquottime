// What the Roadmap page says. Every item names its source, so it can be checked:
//   rel/3.xxx  = a platform release branch (its commit message describes the change)
//   plan §n    = the platform's roadmap plan (kept privately), section n
// "Recently built" is merged into the beta branch; "Being built" is on an open release branch.
// No dates, and nothing about IP, contracts, IT or named people.
// mascot: the armadillo pose beside each group's heading (tools/content/mascot.mjs).

export const intro = {
  title: 'Roadmap',
  sub: "What aliquotTime does today, what's being built, and what's planned next.",
  order: [
    ['Every kind of core', 'First, any shared instrument core can set up and run on aliquotTime.'],
    ['Your core, your way', "Next, everything a core might want to change becomes a setting, so nothing is fixed in the code."],
    ['Your own branding', 'Then every piece of branding can be changed or removed.'],
  ],
  orderSource: 'plan, Priorities',
};

export const groups = [
  {
    id: 'now',
    mascot: 'check',
    title: 'Available now',
    tag: 'In beta',
    tone: 'now',
    sub: 'Built and in use on the beta test sites.',
    items: [
      ['Booking', "A calendar for every instrument, with booking rules for each instrument type, a waitlist, and booking from an instrument's QR code.", 'plan §1'],
      ['Access and training', 'Access levels for each instrument type, granted for the whole type or for each instrument. Courses with certificates, which can be exported as SCORM.', 'plan §1; rel/3.802'],
      ['Charges and recharge', 'Rates, tiers, approvals over an amount you set, and a monthly charge export for each core.', 'plan §1'],
      ['Service requests', 'Built-in and custom request types for the services a core offers.', 'plan §1'],
      ['Settings and roles', 'Hundreds of settings, a core setup file with starter templates, admins added in the app, and temporary roles.', 'plan §1'],
      ['Phone layout', 'A phone top bar and tabs along the bottom. The calendar, bookings, account and QR booking work on a phone, and the other pages are partly done.', 'plan §7'],
    ],
  },
  {
    id: 'recent',
    mascot: 'celebrate',
    title: 'Recently built',
    tag: 'Built',
    tone: 'built',
    sub: 'The newest additions to the beta.',
    items: [
      ['Edit page', "Admins turn on Edit page to change a page's words in place, in the core's own words. They also pick which pages each role sees in the top bar.", 'rel/3.797; rel/3.803'],
      ['Charge for bookings', "A core that doesn't charge turns it off, which hides prices and the finance pages.", 'rel/3.798'],
      ['Waived charges', 'A waived charge shows as a Waived tag, with the amount on hover and in the booking details.', 'rel/3.799'],
      ['Color themes', 'Ready-made color themes, each previewed before you pick it, plus a color for the current time line.', 'rel/3.800'],
      ['Help that fits the core', 'Help shows the sections for what the core has, and admins can reorder, hide and add sections.', 'rel/3.801'],
      ['Booking emails for admins', 'An admin can get an email each time a chosen user books, and booking emails can carry a calendar file.', 'rel/3.802'],
      ['Custom holidays', 'A core adds its own days to the calendar, and each one can block bookings.', 'rel/3.804'],
      ['Logo choices', "With no logo set, the app shows the core's logo first. The app's own logo can also be the loading icon.", 'rel/3.805'],
      ['Help in your words', "Admins change everything on Help with Edit page, including the help link, each card's name and line, and which cards show.", 'rel/3.806'],
      ['Training report cards', 'Admins choose the cards and charts on Training reports with Edit page.', 'rel/3.807'],
      ['Notification sound', 'A short sound for new Inbox items. Each user turns it on and picks the sound.', 'rel/3.808'],
      ['Text size and page width', 'Pages grow with the window, and each user picks a text size and a page width in Account.', 'rel/3.809'],
      ['Setup questions', "A new core's admin answers a few setup questions, one per screen, each with an (i) that explains it. Each answer is saved as a normal setting.", 'rel/3.812'],
    ],
  },
  {
    id: 'building',
    mascot: 'schedule',
    title: 'Being built',
    tag: 'In progress',
    tone: 'building',
    sub: 'Built or under way, and being checked before it goes on.',
    items: [
      ['Website builder', "A page builder for each core's own website. It is built and stays off while it's tested.", 'plan §1'],
      ['Labs the core adds', 'A core adds and edits its own labs, as well as the labs from the sign-in directory.', 'plan §3, row 8'],
    ],
  },
  {
    id: 'planned',
    mascot: 'idea',
    title: 'Planned',
    tag: 'Planned',
    tone: 'planned',
    sub: 'Next on the plan, in the order above.',
    sections: [
      ['Setting up a new core', [
        ['+ Create new core', 'An admin selects + Create new core, answers a few setup questions, and starts setting up. A preview shows the answers before anything is saved.', 'plan §2.1'],
        ['Invite link for the first admin', 'A link that makes its one invited user the new core’s first admin. It works once, and only for that address.', 'plan §2.1, §9'],
        ['Starter templates', 'The kind of facility picks a starter template, with templates for more kinds of core.', 'plan §3, row 7; §9'],
      ]],
      ['Service requests', [
        ['Sample sheets', 'One row per sample, typed in or uploaded as a .csv or Excel file, and checked before the core accepts the request.', 'plan §9'],
        ['Plate layouts', '96- and 384-well layouts on the sample sheet.', 'plan §9'],
        ['Sample drop-off', 'A received step that records the count, the condition and who received the samples.', 'plan §9'],
        ['Queue and assignment', 'One staff member assigned to each request, and the order of the queue.', 'plan §9'],
        ['Expected completion', 'An expected completion date and queue position that the requester can see.', 'plan §9'],
        ['Staff hours', "Hours logged on a request, billed in the month's export.", 'plan §9'],
        ['Batching into runs', "Requests join a run, and the run starts when it reaches the core's fill threshold.", 'plan §9'],
        ['Results delivery', 'A delivery link, a results-ready notice and a date the results are kept until.', 'plan §9'],
        ['Report files', 'A report file on a finished request that only the requester and the core can open.', 'plan §9'],
        ['Stages in your words', "Request stages in the core's own words, such as a QC step.", 'plan §9'],
      ]],
      ['Customization', [
        ['Instrument type rules', "Each built-in behavior of an instrument type becomes its own rule, so any type can turn it on.", 'plan §3, row 1'],
        ['Neutral preset types', 'Preset instrument types that suit any core.', 'plan §3, row 3'],
        ['Holidays kept in the app', 'Closed days for a core that has no holiday calendar.', 'plan §3, row 5'],
      ]],
      ['Branding', [
        ['Logo and name choices', 'No logo, the core’s logo or your own, and the organization’s name in words and on certificates, all as settings.', 'plan §9, R1 to R2'],
        ['No fixed branding', 'Every branded word, picture and address becomes a setting that a core can change or remove.', 'plan §4; §9, R3 to R5'],
      ]],
      ['Reliability', [
        ['Browser tests', 'Browser tests of each main task for each role, run before every release.', 'plan §9'],
        ['Many users at once', 'Tests of many users booking at the same time, and page load times on every site.', 'plan §9'],
        ['Restore drills', 'Practice restores from backups on a copy of a test site.', 'plan §9'],
      ]],
    ],
  },
  {
    id: 'later',
    mascot: 'wave',
    title: 'Later',
    tag: 'Later',
    tone: 'later',
    sub: 'Further out, after the plan above.',
    items: [
      ['Phone support everywhere', 'Every page made for a phone, including the week and month calendar.', 'plan §7'],
      ['Bookings without Google Calendar', 'Bookings kept in the app itself, for a core that has no Google Calendar.', 'plan §1, §9'],
      ['More sign-in options', 'Sign-in options beyond the one in use today.', 'plan, Priorities; §9'],
    ],
  },
];
