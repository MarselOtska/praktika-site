import type { Dict } from './index';

// English mirrors the Greek page. The demo transcript stays in Greek on
// purpose: the call happened in Greek, the follow-up goes out in English.

const en: Dict = {
  lang: 'en',
  ogLocale: 'en_GB',
  meta: {
    title: 'Praktika: from conversation to decisions',
    description:
      'Praktika turns a recorded client meeting into a draft with decisions, owners and dates. You review, approve and send the follow-up email, in Greek or English.',
  },
  skip: 'Skip to content',
  nav: {
    label: 'Main navigation',
    home: 'Praktika, home',
    links: [
      { href: '#how', label: 'How it works' },
      { href: '#trust', label: 'Security' },
      { href: '#pricing', label: 'Pricing' },
      { href: '#faq', label: 'Questions' },
    ],
    langLabel: 'Language',
    cta: 'Request a pilot',
  },
  hero: {
    kicker: 'For Greek agencies with bilingual clients',
    titleA: 'From conversation',
    titleB: 'to decisions.',
    sub: 'Upload the recording of a client meeting. Praktika drafts the decisions, owners and dates, each one tied to the moment it was said. You review, approve and send the follow-up email.',
    ctaPrimary: 'Request a pilot',
    ctaSecondary: 'See how it works',
    note: '4-week pilot · €150 + VAT',
    replay: 'Replay',
    replayLabel: '(the demonstration)',
    figLabel:
      'Demonstration with fictional data: a line from a Greek recording becomes a decision with an owner and a date, then an approved email to the client in English.',
  },
  demo: {
    sheetTitle: 'Studio Κύμα × Ελαιώνας Α.Ε.',
    sheetMeta: 'Tue 14/1 · 42:10',
    sheetLabel: 'TRANSCRIPT',
    lines: [
      { t: '00:12:05', who: 'Νίκος Π.', text: 'Το νέο site το θέλουμε online πριν από τις εκπτώσεις.' },
      { t: '00:14:32', who: 'Μαρία Κ.', text: 'Εντάξει. Στέλνω τα τελικά κείμενα μέχρι την Παρασκευή.' },
      { t: '00:15:10', who: 'Νίκος Π.', text: 'Τις φωτογραφίες τις αφήνουμε για τον Φεβρουάριο.' },
    ],
    cardLabel: 'Decision',
    cardText: 'Final copy for the new site',
    owner: 'Μαρία Κ.',
    date: 'Fri 24/1',
    pending: 'Needs review',
    confirmed: 'Confirmed',
    source: 'Listen at 00:14:32',
    mailTo: 'To: Ελαιώνας Α.Ε.',
    mailSubject: 'Next steps from our meeting on 14/1',
    mailBody: 'Μαρία Κ. will send the final copy by Friday 24/1.',
    stamp: 'APPROVED',
    fictional: 'Fictional data',
  },
  problem: {
    num: '§ 01',
    label: 'THE PROBLEM',
    title: 'The email nobody trusts',
    lead: 'After every meeting, someone writes the next-steps email from memory. The client reads it and wonders:',
    leadEm: 'is that what we agreed?',
    notes: [
      'The call was in Greek, the email has to go out in English. Or the other way round.',
      'Notes stay in personal notebooks, half-finished and without dates.',
      'Who took on what is only in the recording, and nobody listens to it again.',
    ],
  },
  review: {
    num: '§ 02',
    label: 'THE REVIEW',
    title: 'Every decision has a source',
    intro: 'Praktika does not write a summary for you to take on faith. It shows where every line came from, so you can check it in seconds.',
    cols: [
      {
        k: 'AUDIO',
        title: 'The excerpt',
        text: 'The sentence as it was spoken, with the timestamp from the recording. One click and you hear the moment.',
      },
      {
        k: 'DECISION',
        title: 'Owner and date',
        text: 'What was decided, who owns it, by when. Anything uncertain is flagged for confirmation.',
      },
      {
        k: 'EMAIL',
        title: 'Approved email',
        text: 'The project manager corrects, approves and sends. Without approval, nothing leaves.',
      },
    ],
  },
  steps: {
    num: '§ 03',
    label: 'HOW IT WORKS',
    title: 'Three steps, a person at the end',
    items: [
      {
        title: 'Upload',
        text: 'The recording you already have. No bot joins your calls. Your Google or Microsoft calendar fills in the meeting title and attendees.',
      },
      {
        title: 'Review',
        text: 'Praktika proposes decisions, owners and dates. Every item opens its moment in the recording. Correct whatever needs correcting.',
      },
      {
        title: 'Send',
        text: 'Approve the follow-up email to your client, in Greek or English. It leaves only when you approve it.',
      },
    ],
  },
  compare: {
    num: '§ 04',
    label: 'COMPARISON',
    title: 'What changes in practice',
    caption: 'Three ways to produce minutes for a client meeting',
    rowHead: 'Criterion',
    cols: ['Handwritten minutes', 'Generic transcriber', 'Praktika'],
    yes: 'Yes',
    no: 'No',
    rows: [
      { k: 'Greek', v: [['yes', 'As good as the note-taker'], ['part', 'Depends on the tool'], ['yes', 'Greek and English in the same call']] },
      { k: 'Link to the excerpt', v: [['no', 'From memory'], ['part', 'Full transcript only'], ['yes', 'Every decision at its moment']] },
      { k: 'Approval before sending', v: [['part', 'Informal'], ['no', 'Not built in'], ['yes', 'Always, by a person']] },
      { k: 'Calendar', v: [['no', 'Copied by hand'], ['part', 'Depends on the tool'], ['yes', 'Google or Microsoft']] },
      { k: 'Email to the client', v: [['part', 'Written from scratch'], ['no', 'Copy and paste'], ['yes', 'Ready draft, Greek or English']] },
      { k: 'EU hosting', v: [['part', 'Wherever the notebook is'], ['part', 'Depends on the provider'], ['yes', 'Yes']] },
    ],
    legend: { yes: 'Yes', part: 'Partly', no: 'No' },
  },
  trust: {
    num: '§ 05',
    label: 'TRUST',
    title: 'Plain commitments, in plain words',
    items: [
      { k: 'HOSTING', text: 'Recordings and minutes are hosted on infrastructure inside the European Union.' },
      { k: 'DELETION', text: 'Audio is deleted 7 days after approval. That is the default, and you can change it.' },
      { k: 'APPROVAL', text: 'Nothing is sent to your client without approval from a person on your team.' },
      { k: 'TRAINING', text: 'Your data is not used to train models.' },
    ],
    note: 'Only upload recordings you have permission to use.',
  },
  pricing: {
    num: '§ 06',
    label: 'PRICING',
    title: 'Start with a pilot',
    plans: [
      {
        name: 'Pilot',
        term: '4 weeks',
        price: '€150',
        per: '+ VAT, one-off',
        items: ['One team', 'Up to 20 recorded hours', 'One calendar, Google or Microsoft'],
        cta: 'Request a pilot',
        primary: true,
      },
      {
        name: 'Subscription',
        term: 'Monthly',
        price: '€99',
        per: '+ VAT / month',
        items: ['10 recorded hours a month', 'Email in Greek or English', 'Audio deleted 7 days after approval'],
        cta: 'Ask us',
        primary: false,
      },
    ],
    vat: 'Prices exclude VAT.',
  },
  faq: {
    num: '§ 07',
    label: 'QUESTIONS',
    title: 'Questions before the pilot',
    items: [
      {
        q: 'Do I need permission to upload a recording?',
        a: 'Yes. Only upload recordings you have permission to use. Let participants know before the recording starts.',
      },
      {
        q: 'Which languages does it support?',
        a: 'Greek and English, including calls that move from one language to the other. You send the follow-up email in Greek or English.',
      },
      {
        q: 'Which calendars can I connect?',
        a: 'Google or Microsoft. The calendar is only used to fill in the meeting title and attendees. No bot joins your calls.',
      },
      {
        q: 'When is the audio deleted?',
        a: 'By default, 7 days after the minutes are approved. You can set a different period.',
      },
      {
        q: 'Who sees the data?',
        a: 'Your team, and your client only once you approve and send the email. Data is hosted in the EU and is not used to train models.',
      },
      {
        q: 'What if it gets a name wrong?',
        a: 'You correct it in the draft before approving. Every item links to its moment in the recording, so you can hear exactly what was said.',
      },
    ],
  },
  final: {
    titleA: 'The next email,',
    titleB: 'right the first time.',
    text: 'Tell us a little about your team and your client meetings.',
    cta: 'Write to us',
  },
  footer: {
    company: '[Επωνυμία εταιρείας] · ΑΦΜ [—] · Αθήνα',
    privacy: 'Privacy',
    terms: 'Terms',
    made: 'Made in Athens',
    rights: '© 2026 Praktika',
  },
  mailSubject: 'Praktika pilot',
};

export default en;
