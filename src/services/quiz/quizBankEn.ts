import type { QuizQuestion } from '../../types/index.ts';

export const QUIZ_QUESTIONS_EN: QuizQuestion[] = [
  {
    id: 1,
    channel: 'WhatsApp',
    scenarioContext: 'Courier Delivery WhatsApp Message Simulation',
    senderTitle: 'Unknown Number (+62 821-XXXX-9901)',
    timestamp: 'Today, 1:42 PM',
    messageContent:
      'Your J&T parcel for Mrs. Rahma is held at our logistics hub because the street address is unreadable. Please download the official tracking app: VIEW_PACKAGE_PHOTO.apk and install it on your phone so our courier can deliver it this afternoon.',
    questionPrompt: 'What is the most appropriate and safe action for you to take?',
    options: [
      {
        id: 'opt-1a',
        text: 'Download and install the .apk file to check your package contents.',
        isSafe: false,
        feedbackExplanation:
          'Extremely dangerous. Unknown .apk files are commonly banking trojans designed to steal SMS and OTP codes from your device.',
      },
      {
        id: 'opt-1b',
        text: 'Ignore the file, do not install it, and check the tracking number via the official courier app or website.',
        isSafe: true,
        feedbackExplanation:
          'Excellent choice! Legitimate couriers never ask customers to install .apk files through messaging apps to track parcels.',
      },
      {
        id: 'opt-1c',
        text: 'Reply to the message with a photo of your ID card so the courier knows who you are.',
        isSafe: false,
        feedbackExplanation:
          'High risk. Never send personal identity documents like ID cards to unverified numbers.',
      },
    ],
    learningTakeaway:
      'Real couriers provide text tracking numbers for official portals, never .apk application packages.',
    trapAnalysis: {
      tacticName: 'Malicious APK Bait',
      manipulationMechanism:
        'Attackers exploit curiosity and anxiety over a held parcel, pressuring victims to bypass phone security warnings and install SMS/OTP-stealing malware.',
      safetyLesson:
        'Legitimate couriers never ask customers to download APKs via chat. Track shipments exclusively via official apps or websites.',
    },
  },
  {
    id: 2,
    channel: 'SMS',
    scenarioContext: 'Bank Account Security SMS Simulation',
    senderTitle: 'SMS from: BANK-ALERT',
    timestamp: 'Yesterday, 9:15 AM',
    messageContent:
      'ALERT: Suspicious login activity was detected on your account from an unrecognized location. Cancel this transaction and secure your account within 15 minutes at http://bca-klik-verifikasi.xyz/login before permanent lockout.',
    questionPrompt: 'What is the wisest and safest response?',
    options: [
      {
        id: 'opt-2a',
        text: 'Click the link immediately out of fear that funds will be deducted within 15 minutes.',
        isSafe: false,
        feedbackExplanation:
          'Dangerous. The 15-minute countdown is a panic tactic designed to make you submit credentials on a lookalike portal.',
      },
      {
        id: 'opt-2b',
        text: 'Do not click the link, and verify transaction history directly via the official Mobile Banking app or official bank hotline.',
        isSafe: true,
        feedbackExplanation:
          'Very safe choice! You verified the claim through an independent official channel rather than trusting the message.',
      },
      {
        id: 'opt-2c',
        text: 'Share the link on social media to ask friends whether the site looks genuine.',
        isSafe: false,
        feedbackExplanation:
          'Unadvisable. Sharing suspicious links puts others in your network at risk of accidentally clicking them.',
      },
    ],
    learningTakeaway:
      'Inspect domains: legitimate banks use verified corporate domains (.com or .co.id), not cheap extensions like .xyz or .site.',
    trapAnalysis: {
      tacticName: 'Artificial Urgency & Phishing Domain',
      manipulationMechanism:
        'Creates instant panic with a 15-minute countdown and permanent lockout threat to override critical thinking and harvest login credentials.',
      safetyLesson:
        'When confronted with urgent bank suspension alerts, never tap embedded links. Verify directly via your official banking app or hotline.',
    },
  },
  {
    id: 3,
    channel: 'Email',
    scenarioContext: 'Fake Subscription Invoice Email Simulation',
    senderTitle: 'Email from: billing@support-cloudpay-invoice.com',
    timestamp: '2 days ago',
    messageContent:
      'Dear Customer, your automatic payment for the Premium Cloud Suite of $60.00 has been debited. If you did not authorize this transaction, click the "Cancel and Refund" button below.',
    questionPrompt: 'What step should you take?',
    options: [
      {
        id: 'opt-3a',
        text: 'Click "Cancel and Refund" immediately to stop the charges.',
        isSafe: false,
        feedbackExplanation:
          'Dangerous. Fake refund buttons are crafted to lure you into typing debit or credit card details voluntarily.',
      },
      {
        id: 'opt-3b',
        text: 'Check your real bank statement independently without clicking any links in the email.',
        isSafe: true,
        feedbackExplanation:
          'Exactly right! Always treat independent bank records as the single source of truth, not unverified billing emails.',
      },
      {
        id: 'opt-3c',
        text: 'Reply with your debit card number asking for transaction verification.',
        isSafe: false,
        feedbackExplanation:
          'Severe risk! Never send payment card numbers over unencrypted email replies.',
      },
    ],
    learningTakeaway:
      'Fake invoice scams rely on fear of unexpected charges. Always inspect your actual bank statement directly.',
    trapAnalysis: {
      tacticName: 'Financial Fear & Refund Bait',
      manipulationMechanism:
        'Exploits fear of an unauthorized charge, guiding victims toward a bogus "refund" form designed to harvest card credentials.',
      safetyLesson:
        'Check your actual bank or card statement independently. Never click cancellation or refund buttons in unsolicited billing emails.',
    },
  },
  {
    id: 4,
    channel: 'Group Chat',
    scenarioContext: 'Family Group Chat Chain Message Simulation',
    senderTitle: 'Forwarded message in family WhatsApp group',
    timestamp: 'Yesterday, 7:30 PM',
    messageContent:
      'Government is distributing $50 educational subsidy balances to all students. Register before quotas run out: http://subsidi-kuota-pendidikan.club/?reg. Forward to 5 groups to activate your claim code!',
    questionPrompt: 'How should you react to this message?',
    options: [
      {
        id: 'opt-4a',
        text: 'Forward the message to 5 other groups so your claim quota activates.',
        isSafe: false,
        feedbackExplanation:
          'Incorrect. Spreading chain phishing messages exposes family and friends to data theft.',
      },
      {
        id: 'opt-4b',
        text: 'Open the link and enter your phone number and bank account info.',
        isSafe: false,
        feedbackExplanation:
          'Very hazardous. Fake subsidy portals harvest telephone and banking details for secondary scams.',
      },
      {
        id: 'opt-4c',
        text: 'Advise group members that this is a hoax/phishing scam and look up official info on official government portals (.go.id).',
        isSafe: true,
        feedbackExplanation:
          'Great job! You broke the chain of social engineering and helped protect people close to you.',
      },
    ],
    learningTakeaway:
      'Official government aid is published exclusively on verified government domains (.go.id), never generic extensions like .club.',
    trapAnalysis: {
      tacticName: 'Reward Bait & Social Chain',
      manipulationMechanism:
        'Dangles free educational subsidies and exploits family trust by conditioning rewards on forwarding, multiplying victims rapidly.',
      safetyLesson:
        'Legitimate government programs appear only on verified official portals and never require chain-forwarding messages in group chats.',
    },
  },
  {
    id: 5,
    channel: 'Telegram',
    scenarioContext: 'Colleague / Workplace Impersonation Simulation',
    senderTitle: 'New Telegram account using your coworker photo',
    timestamp: 'Today, 10:05 AM',
    messageContent:
      'Hi, this is my new emergency number, my main phone is in repair. I urgently need to pay an office vendor right now and my banking app is locked on this temporary phone. Can you spot me a $150 transfer to the vendor account? I will repay you this evening.',
    questionPrompt: 'What is the wisest action before transferring any money?',
    options: [
      {
        id: 'opt-5a',
        text: 'Transfer the funds right away because the avatar shows a colleague you know well.',
        isSafe: false,
        feedbackExplanation:
          'Careless. Profile photos from social media are effortlessly copied by identity impersonators.',
      },
      {
        id: 'opt-5b',
        text: 'Call the colleague on their known old number or speak in person to confirm the request.',
        isSafe: true,
        feedbackExplanation:
          'Gold standard! Always perform two-way (out-of-band) verification before transferring money on emergency requests.',
      },
      {
        id: 'opt-5c',
        text: 'Transfer half the requested amount just to be on the safe side.',
        isSafe: false,
        feedbackExplanation:
          'Still risky. The key step is verifying authenticity first, not negotiating the transfer amount.',
      },
    ],
    learningTakeaway:
      'Impersonation exploits empathy and politeness. Always verify via voice call on known contact numbers before sending money.',
    trapAnalysis: {
      tacticName: 'Colleague Identity Impersonation',
      manipulationMechanism:
        'Hijacks a familiar profile photo to manufacture instant trust, then fabricates an urgent financial emergency to bypass verification.',
      safetyLesson:
        'Always verify via a direct voice call to a previously saved number or in person before transferring money to a new account.',
    },
  },
  {
    id: 6,
    channel: 'WhatsApp',
    scenarioContext: 'Digital Wedding Invitation (.APK) Simulation',
    senderTitle: 'Unknown Number (+62 852-XXXX-7741)',
    timestamp: 'Today, 4:20 PM',
    messageContent:
      'Warm greetings, we kindly invite you to our wedding reception next Sunday. Attached is the official digital invitation: DIGITAL_WEDDING_INVITE.apk (4.2 MB). Please open it to see the venue map.',
    questionPrompt: 'What is the safest decision when receiving an .apk invitation file?',
    options: [
      {
        id: 'opt-6a',
        text: 'Install the .apk file because the sender used a polite greeting and small file size.',
        isSafe: false,
        feedbackExplanation:
          'Dangerous! Attackers use polite greetings and wedding themes so recipients drop their guard and install malware.',
      },
      {
        id: 'opt-6b',
        text: 'Do not download or install the .apk file; ignore unknown senders or confirm via voice call if they claim to be an acquaintance.',
        isSafe: true,
        feedbackExplanation:
          'Correct! Real digital invitations are web pages, images (.jpg/.png), or safe PDFs—never Android .apk installers.',
      },
      {
        id: 'opt-6c',
        text: 'Forward the .apk file to a family member so they can open it on another phone.',
        isSafe: false,
        feedbackExplanation:
          'Hazardous! Forwarding malicious installer files only shifts the SMS/OTP hijacking threat to someone in your family.',
      },
    ],
    learningTakeaway:
      'Legitimate event invitations never use .apk files. Never install sideloaded packages received through messaging apps.',
    trapAnalysis: {
      tacticName: 'Happy-Occasion Social Engineering (.APK)',
      manipulationMechanism:
        'Leverages social politeness and wedding excitement to push users past security warnings to install SMS/OTP-stealing trojans.',
      safetyLesson:
        'Never open or install .apk files sent in WhatsApp chats, even if titled as wedding invitations or official letters.',
    },
  },
  {
    id: 7,
    channel: 'QRIS',
    scenarioContext: 'Tampered QRIS Sticker Replacement Simulation',
    senderTitle: 'Layered QRIS Sticker on Counter / Donation Box',
    timestamp: 'Today, 12:10 PM',
    messageContent:
      'When paying Rp 28,000 at a coffee stand by scanning a slightly peeling QRIS sticker pasted over the acrylic counter stand, your banking app displays merchant name "ABADI ACCESSORIES SHOP" instead of the coffee shop name.',
    questionPrompt: 'What is the safest step before entering your payment PIN?',
    options: [
      {
        id: 'opt-7a',
        text: 'Proceed with PIN entry anyway because the QR code sits on the shop counter.',
        isSafe: false,
        feedbackExplanation:
          'Unsafe! Fraudsters frequently paste lookalike QRIS stickers over legitimate standees to divert customer payments.',
      },
      {
        id: 'opt-7b',
        text: 'Cancel the payment screen, alert the cashier to the mismatched merchant name, and request the official QR code from their POS screen.',
        isSafe: true,
        feedbackExplanation:
          'Well done! Always verify the merchant name and city shown in your payment app before entering your PIN.',
      },
      {
        id: 'opt-7c',
        text: 'Send Rp 1,000 first to test whether the cashier receives the money.',
        isSafe: false,
        feedbackExplanation:
          'Unnecessary and still sends money to a potentially tampered code. Asking the cashier directly is instant and safe.',
      },
    ],
    learningTakeaway:
      'Always match the merchant name displayed in your e-wallet or banking app after scanning any QR code before confirming.',
    trapAnalysis: {
      tacticName: 'QR Sticker Overlay (Quishing)',
      manipulationMechanism:
        'Attackers stick their own QR code on top of merchant stands, counting on hurried shoppers skipping merchant-name confirmation.',
      safetyLesson:
        'Always verify the merchant name shown inside your banking app and watch out for stickers pasted loosely atop printed boards.',
    },
  },
  {
    id: 8,
    channel: 'Telegram',
    scenarioContext: 'Fake Part-Time Like/Subscribe Job Simulation',
    senderTitle: 'Telegram Account "HR Digital Recruitment Nusantara"',
    timestamp: 'Yesterday, 3:40 PM',
    messageContent:
      'Congratulations! You qualified for flexible remote work liking videos for Rp 50,000 per task. Your first payout was credited! To unlock VIP tasks paying Rp 500,000, please transfer a Rp 300,000 activation deposit to the coordinator account.',
    questionPrompt: 'How should you evaluate a part-time task offer requiring an upfront deposit?',
    options: [
      {
        id: 'opt-8a',
        text: 'Transfer the Rp 300,000 deposit quickly because the small initial payout worked.',
        isSafe: false,
        feedbackExplanation:
          'Watch out! Small initial payouts are bait designed to build false trust before scammers vanish with larger deposits.',
      },
      {
        id: 'opt-8b',
        text: 'Refuse to deposit money, end communication immediately, and block the task group.',
        isSafe: true,
        feedbackExplanation:
          'Smart move! Legitimate employers pay workers—they never demand escalating security or VIP deposits.',
      },
      {
        id: 'opt-8c',
        text: 'Invite friends to join so everyone can collect the first starter bonus.',
        isSafe: false,
        feedbackExplanation:
          'Risky! Bringing friends into task scams exposes them to escalating financial traps.',
      },
    ],
    learningTakeaway:
      'Real jobs pay employees for work; they never ask candidates to transfer activation or task deposits.',
    trapAnalysis: {
      tacticName: 'Task Scam & Starter Payout Bait',
      manipulationMechanism:
        'Uses real micro-payouts to manufacture credibility, then locks withdrawals behind escalating deposit tiers using sunk-cost psychology.',
      safetyLesson:
        'Never transfer deposit fees to unlock salaries or commissions. Exit and block immediately when asked for money.',
    },
  },
  {
    id: 9,
    channel: 'SMS',
    scenarioContext: 'Illegal Unlicensed Instant Loan App SMS Simulation',
    senderTitle: 'SMS from: DANA-CAIR-KILAT',
    timestamp: 'Today, 8:50 AM',
    messageContent:
      'NEED URGENT CASH? Up to Rp 15M disbursed in 5 minutes with NO credit check—just send your ID photo & grant phone contacts access. Download the app directly at https://dana-cepat-resmi.top/app today!',
    questionPrompt: 'Why must instant loan offers like this be avoided?',
    options: [
      {
        id: 'opt-9a',
        text: 'It is safe as long as you borrow only the smallest loan amount.',
        isSafe: false,
        feedbackExplanation:
          'High risk! Illegal loan apps harvest your contact list and photo gallery on installation to harass or extort you later.',
      },
      {
        id: 'opt-9b',
        text: 'Ignore the .top download link and verify licensed lenders exclusively via official OJK channels (OJK hotline 157).',
        isSafe: true,
        feedbackExplanation:
          'Correct! Always check regulator-licensed registries and avoid sideloaded finance apps from cheap domains.',
      },
      {
        id: 'opt-9c',
        text: 'Send your ID card photo first just to ask about the monthly interest rate.',
        isSafe: false,
        feedbackExplanation:
          'Dangerous! Unverified collectors frequently misuse ID photos to open fraudulent loans under your identity.',
      },
    ],
    learningTakeaway:
      'Illegal loan apps rely on sideload links (.top/.xyz domains), bypass app stores, and demand access to contacts and galleries.',
    trapAnalysis: {
      tacticName: 'Instant Cash Bait & Contact Data Harvesting',
      manipulationMechanism:
        'Exploits urgent financial stress with zero-requirement promises while demanding full phone contacts permissions for intimidation.',
      safetyLesson:
        'Verify financial apps with OJK (hotline 157) before installing or sharing national ID photos.',
    },
  },
  {
    id: 10,
    channel: 'WhatsApp',
    scenarioContext: 'Hijacked Family WhatsApp Account Simulation',
    senderTitle: 'Saved Contact "Andi (Brother)"',
    timestamp: 'Tonight, 9:14 PM',
    messageContent:
      'Hey, please help me quickly—my ATM card is blocked at the hospital. Transfer 1.5M to my friend BRI account under Dedi Pratama right now and I will pay you back tonight. Do not call please, I am inside the ER room and cannot answer calls.',
    questionPrompt: 'What is the safest verification action?',
    options: [
      {
        id: 'opt-10a',
        text: 'Transfer immediately because the message came from your brother’s actual WhatsApp contact.',
        isSafe: false,
        feedbackExplanation:
          'Dangerous! Legitimate WhatsApp accounts can be hijacked via stolen OTP codes, letting attackers chat from the real number.',
      },
      {
        id: 'opt-10b',
        text: 'Call your brother via regular cellular phone call (non-WA) or contact another family member at home to verify his location.',
        isSafe: true,
        feedbackExplanation:
          'Spot on! "Do not call" plus transferring to a third-party account name are hallmark cues of a hijacked WhatsApp account.',
      },
      {
        id: 'opt-10c',
        text: 'Ask the sender to reply with an SMS OTP code to prove account ownership.',
        isSafe: false,
        feedbackExplanation:
          'Misguided! Identity checks must happen out-of-band via voice call or another relative—never via OTP codes.',
      },
    ],
    learningTakeaway:
      'Be wary of urgent family chat requests forbidding voice calls and asking for transfers to third-party bank accounts.',
    trapAnalysis: {
      tacticName: 'Account Takeover & Call Blocking Excuse',
      manipulationMechanism:
        'Abuses a hijacked relative’s real WhatsApp number and creates medical urgency while banning phone calls to block voice verification.',
      safetyLesson:
        'Whenever a relative requests money by chat yet refuses calls and uses another person’s bank account, confirm via cellular call or family.',
    },
  },
  {
    id: 11,
    channel: 'Group Chat',
    scenarioContext: 'Guaranteed Daily Profit Investment Group Simulation',
    senderTitle: 'Telegram Group "Trusted Daily Profit Trading"',
    timestamp: 'Today, 11:05 AM',
    messageContent:
      'TODAY DEPOSIT SLOTS OPEN! Deposit Rp 1M for a GUARANTEED Rp 1.3M payout in 3 hours with zero risk! Guided by a famous analyst. Only 2 slots remaining before admin closes intake at 12:00 PM!',
    questionPrompt: 'How should you respond to guaranteed risk-free returns within hours?',
    options: [
      {
        id: 'opt-11a',
        text: 'Deposit Rp 1M to test it since dozens of members posted payout screenshots.',
        isSafe: false,
        feedbackExplanation:
          'Classic trap! Chat group transfer screenshots and cheering testimonials are easily fabricated by coordinated scam accounts.',
      },
      {
        id: 'opt-11b',
        text: 'Leave the group without transferring anything—guaranteed massive returns within hours are unrealistic and unlicensed.',
        isSafe: true,
        feedbackExplanation:
          'Wise choice! Healthy investing follows 2L: Legal (licensed by OJK/Bappebti) and Logical (realistic returns with transparent risk).',
      },
      {
        id: 'opt-11c',
        text: 'Send your bank account profile to the admin to check eligibility for the last 2 slots.',
        isSafe: false,
        feedbackExplanation:
          'Unsafe! Handing financial details to unlicensed group admins exposes you to follow-on fraud.',
      },
    ],
    learningTakeaway:
      'Legitimate investments never promise risk-free returns in hours. Check licensing and keep both Legal & Logical rules in mind.',
    trapAnalysis: {
      tacticName: 'Limited-Slot FOMO & Ponzi Bait',
      manipulationMechanism:
        'Stacks fake member payout screenshots alongside countdown deadlines so victims transfer money before verifying regulator licenses.',
      safetyLesson:
        'Reject every pooled-fund scheme promising guaranteed fast profits; check licensing directly with financial regulators.',
    },
  },
  {
    id: 12,
    channel: 'WhatsApp',
    scenarioContext: 'AI Voice-Note Impersonation (Deepfake) Simulation',
    senderTitle: 'Foreign Roaming Number (+44 77XX-XXX-218)',
    timestamp: 'Today, 2:55 PM',
    messageContent:
      'Hi, this is Dad using a roaming SIM because my main phone was lost. You heard my voice note right? Please quickly read out the 6-digit SMS code that just arrived on your phone so I can reactivate my bank app.',
    questionPrompt: 'What is the safest response to an urgent voice note asking for an SMS code?',
    options: [
      {
        id: 'opt-12a',
        text: 'Read out the 6-digit SMS code because the voice note genuinely sounded like your father.',
        isSafe: false,
        feedbackExplanation:
          'Extremely dangerous! Voices can now be cloned with AI from public clips, and that 6-digit SMS is an OTP unlocking your account.',
      },
      {
        id: 'opt-12b',
        text: 'Never share any OTP code, and call your father directly on his saved number or check with relatives.',
        isSafe: true,
        feedbackExplanation:
          'Brilliant! Voice similarity is no longer proof of identity—the golden rule is never sharing OTP codes with anyone.',
      },
      {
        id: 'opt-12c',
        text: 'Send a screenshot of the SMS code instead of typing the digits in chat.',
        isSafe: false,
        feedbackExplanation:
          'Equally hazardous! Sending a screenshot of an OTP code gives attackers full access to hijack your account.',
      },
    ],
    learningTakeaway:
      'Voice notes can be synthesized by AI (deepfake). One-time passcodes (OTPs) are strictly confidential and never shared with anyone.',
    trapAnalysis: {
      tacticName: 'AI Voice Cloning & OTP Harvesting',
      manipulationMechanism:
        'Clones short voice samples from social media to trigger family trust, then pushes the victim to hand over an account-takeover OTP code.',
      safetyLesson:
        'Never read out or screenshot 6-digit OTP verification codes for anyone—even if a voice note sounds like a close family member.',
    },
  },
];
