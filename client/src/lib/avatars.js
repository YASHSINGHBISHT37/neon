/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export const PRESET_AVATARS = [
  {
    id: 0,
    label: 'Rosy',
    group: 'boy',
    src: '/assets/aistudio/boy-1_7495a591.png',
    bg: '#FFE8DC',
    fit: 'contain',
    ring: 'rgba(251, 146, 60, 0.3)',
  },
  {
    id: 1,
    label: 'Smirk',
    group: 'boy',
    src: '/assets/aistudio/boy-2_e2b9e3ae.png',
    bg: '#E6F0FF',
    fit: 'contain',
    ring: 'rgba(96, 165, 250, 0.3)',
  },
  {
    id: 2,
    label: 'Specs',
    group: 'boy',
    src: '/assets/aistudio/boy-3_3d1ede01.png',
    bg: '#FFF4D6',
    fit: 'contain',
    ring: 'rgba(250, 204, 21, 0.32)',
  },
  {
    id: 3,
    label: 'Sunny',
    group: 'boy',
    src: '/assets/aistudio/boy-4_3cfc5916.png',
    bg: '#E4F5EC',
    fit: 'contain',
    ring: 'rgba(52, 211, 153, 0.3)',
  },
  {
    id: 4,
    label: 'Cap',
    group: 'boy',
    src: '/assets/aistudio/boy-5_b16830af.png',
    bg: '#E6EFE6',
    fit: 'contain',
    ring: 'rgba(134, 239, 172, 0.32)',
  },
  {
    id: 5,
    label: 'Beard',
    group: 'boy',
    src: '/assets/aistudio/boy-6_be1a2f07.png',
    bg: '#ECE9FA',
    fit: 'contain',
    ring: 'rgba(167, 139, 250, 0.3)',
  },
  {
    id: 6,
    label: 'Freckles',
    group: 'girl',
    src: '/assets/aistudio/girl-1_bc073317.png',
    bg: '#FDE8EE',
    fit: 'contain',
    ring: 'rgba(244, 114, 182, 0.3)',
  },
  {
    id: 7,
    label: 'Clippy',
    group: 'girl',
    src: '/assets/aistudio/girl-2_90f95275.png',
    bg: '#FFF2CC',
    fit: 'contain',
    ring: 'rgba(251, 191, 36, 0.32)',
  },
  {
    id: 8,
    label: 'Ribbons',
    group: 'girl',
    src: '/assets/aistudio/girl-3_31083654.png',
    bg: '#FCE7F3',
    fit: 'contain',
    ring: 'rgba(249, 168, 212, 0.34)',
  },
  {
    id: 9,
    label: 'Curly',
    group: 'girl',
    src: '/assets/aistudio/girl-4_0e259f86.png',
    bg: '#EEE8FB',
    fit: 'contain',
    ring: 'rgba(196, 181, 253, 0.34)',
  },
  {
    id: 10,
    label: 'Blossom',
    group: 'girl',
    src: '/assets/aistudio/girl-5_39e75cbd.png',
    bg: '#E3F4F8',
    fit: 'contain',
    ring: 'rgba(103, 232, 249, 0.3)',
  },
  {
    id: 11,
    label: 'Beats',
    group: 'boy',
    src: '/assets/avatars/boy_headphones_1797672532616.jpg',
    bg: '#E6F4FF',
    fit: 'cover',
    ring: 'rgba(56, 189, 248, 0.32)',
  },
  {
    id: 12,
    label: 'Beanie',
    group: 'boy',
    src: '/assets/avatars/boy_beanie_1797672537022.jpg',
    bg: '#E8F6EE',
    fit: 'cover',
    ring: 'rgba(52, 211, 153, 0.32)',
  },
  {
    id: 13,
    label: 'Curls',
    group: 'boy',
    src: '/assets/avatars/boy_curly_1797672534083.jpg',
    bg: '#FFF4D9',
    fit: 'cover',
    ring: 'rgba(251, 191, 36, 0.32)',
  },
  {
    id: 14,
    label: 'Ponytail',
    group: 'girl',
    src: '/assets/avatars/girl_ponytail_1797672534998.jpg',
    bg: '#FCEBF0',
    fit: 'cover',
    ring: 'rgba(244, 114, 182, 0.32)',
  },
  {
    id: 15,
    label: 'Glasses',
    group: 'girl',
    src: '/assets/avatars/girl_glasses_1797672537313.jpg',
    bg: '#F0EBFC',
    fit: 'cover',
    ring: 'rgba(167, 139, 250, 0.32)',
  },
  {
    id: 16,
    label: 'Braids',
    group: 'girl',
    src: '/assets/avatars/girl_braids_1797672540066.jpg',
    bg: '#E5F5FA',
    fit: 'cover',
    ring: 'rgba(34, 211, 238, 0.32)',
  },
];

export const MAX_AVATAR_ID = PRESET_AVATARS.length - 1;
export const BOY_AVATARS = PRESET_AVATARS.filter((a) => a.group === 'boy');
export const GIRL_AVATARS = PRESET_AVATARS.filter((a) => a.group === 'girl');

const TITLE_TOKENS = new Set([
  'mr', 'mrs', 'ms', 'miss', 'km', 'ku', 'kum', 'shri', 'smt', 'dr', 'prof', 'mx',
]);

const FEMALE_EXPLICIT_TOKENS = new Set([
  'kaur', 'kumari', 'devi', 'begum', 'bano', 'khatun', 'khatoon', 'bai', 'rani',
  'sultana', 'parveen', 'perveen', 'fathima', 'fatima', 'bibi',
]);

const MALE_EXPLICIT_TOKENS = new Set([
  'kumar', 'prasad', 'shankar', 'narayan', 'bhushan', 'kant', 'nath', 'mohd',
  'md', 'mohammad', 'muhammad', 'ahmed', 'ahmad',
]);

const FEMALE_FIRST_NAMES = new Set([
  'aanchal', 'aanya', 'aaradhya', 'aarti', 'aashna', 'aayushi', 'aditi', 'ahana',
  'aishwarya', 'akanksha', 'akshita', 'alisha', 'aliya', 'amisha', 'amrita',
  'anamika', 'ananya', 'anchal', 'anjali', 'anju', 'ankita', 'anshika', 'anu',
  'anubha', 'anupama', 'anuradha', 'anushka', 'aparna', 'apoorva', 'apurva',
  'aradhana', 'aradhya', 'archana', 'archna', 'arpita', 'arti', 'arunima',
  'asha', 'ashika', 'ashima', 'ashna', 'astha', 'avantika', 'avni', 'ayesha',
  'ayushi', 'babita', 'barkha', 'beena', 'bhagyashree', 'bhanupriya', 'bharti',
  'bhavna', 'bhawna', 'bhumika', 'bindiya', 'bulbul', 'chahat', 'chanchal',
  'chandni', 'charu', 'cheshta', 'chetna', 'chhavi', 'chitra', 'damini',
  'deeksha', 'deepa', 'deepali', 'deepika', 'deepti', 'devika', 'dhriti',
  'diksha', 'dimple', 'disha', 'divya', 'divyanshi', 'dolly', 'drishti',
  'ekta', 'esha', 'eshita', 'falak', 'farha', 'fiza', 'gargi', 'garima',
  'gauri', 'gayatri', 'geeta', 'geetanjali', 'geetika', 'gita', 'gunjan',
  'gurleen', 'harleen', 'harnoor', 'harshita', 'heena', 'hema', 'hemangi',
  'himani', 'himanshi', 'hina', 'honey', 'ilma', 'indira', 'indu', 'iqra',
  'ira', 'isha', 'ishani', 'ishika', 'ishita', 'jahnvi', 'jahnavi', 'jannat',
  'janvi', 'jasleen', 'jaya', 'jayshree', 'jigyasa', 'jiya', 'jyoti', 'jyotsna',
  'kajal', 'kajol', 'kalpana', 'kamakshi', 'kamini', 'kanak', 'kanchan',
  'kanika', 'kanishka', 'karishma', 'kashish', 'kavita', 'kavya', 'khushboo',
  'khushi', 'khyati', 'kirti', 'komal', 'krati', 'kriti', 'kritika', 'kuhu',
  'kumkum', 'kusum', 'lakshmi', 'lata', 'latika', 'lavanya', 'laxmi', 'leena',
  'lipika', 'lovely', 'madhu', 'madhuri', 'mahak', 'mahi', 'mahima', 'maithili',
  'malvika', 'mamta', 'manasi', 'manisha', 'manju', 'mannat', 'mansi', 'manya',
  'meena', 'meenakshi', 'meenu', 'meera', 'megha', 'meghna', 'mehak', 'minakshi',
  'minal', 'mira', 'mishka', 'mitali', 'mona', 'monica', 'monika', 'mridula',
  'muskaan', 'muskan', 'nadia', 'nafisa', 'naina', 'namita', 'namrata', 'nancy',
  'nandani', 'nandini', 'navya', 'nazia', 'neelam', 'neeru', 'neetu', 'neha',
  'nidhi', 'niharika', 'nikita', 'nilam', 'nirmala', 'nisha', 'nishika',
  'niti', 'nitika', 'nitu', 'nivedita', 'nupur', 'nutan', 'palak', 'pallavi',
  'pankhuri', 'paridhi', 'parul', 'payal', 'pinki', 'pinky', 'pooja', 'poonam',
  'poorvi', 'prachi', 'pragati', 'pragya', 'pranali', 'pratibha', 'pratiksha',
  'preeti', 'prerna', 'priti', 'priya', 'priyanka', 'priyanshi', 'puja',
  'punam', 'purnima', 'purvi', 'rachana', 'rachna', 'radha', 'radhika', 'ragini',
  'rajni', 'rakhi', 'ramya', 'rashmi', 'rashi', 'raveena', 'ravina', 'reema',
  'reena', 'reetu', 'rekha', 'renu', 'renuka', 'richa', 'riddhi', 'rimjhim',
  'risha', 'rishika', 'riti', 'ritika', 'ritu', 'riya', 'roshni', 'rubina',
  'ruchi', 'ruchika', 'rupal', 'rupali', 'saanvi', 'saba', 'sabiya', 'sadhna',
  'sagun', 'saheli', 'sakshi', 'saloni', 'samiksha', 'samriddhi', 'sana',
  'sanchita', 'sandhya', 'sangeeta', 'sangita', 'sania', 'saniya', 'sanjana',
  'sanskriti', 'sanvi', 'sapna', 'sarika', 'sarita', 'saroj', 'saumya',
  'savita', 'savitri', 'seema', 'shagun', 'shalini', 'shalu', 'shambhavi',
  'shanaya', 'sharanya', 'shashi', 'sheetal', 'shefali', 'shikha', 'shilpa',
  'shilpi', 'shital', 'shivangi', 'shivani', 'shobha', 'shraddha', 'shree',
  'shreya', 'shrishti', 'shristi', 'shruti', 'shubhangi', 'shweta', 'siddhi',
  'simran', 'sita', 'smita', 'smriti', 'sneh', 'sneha', 'snehal', 'somya',
  'sonal', 'sonali', 'sonam', 'soni', 'sonia', 'sonika', 'soniya', 'soumya',
  'srishti', 'sristi', 'stuti', 'subhi', 'suchita', 'sudha', 'suhana', 'suhani',
  'sujata', 'sukanya', 'suman', 'sumedha', 'sunaina', 'sunita', 'supriya',
  'surbhi', 'sushma', 'sushmita', 'swati', 'sweety', 'tamanna', 'tanisha',
  'tanu', 'tanvi', 'tanya', 'taruna', 'tejaswini', 'tina', 'tripti', 'trisha',
  'tulika', 'twinkle', 'uma', 'unnati', 'upasana', 'urvashi', 'usha', 'vaidehi',
  'vaishali', 'vaishnavi', 'vandana', 'vani', 'vanita', 'vanshika', 'varsha',
  'vasudha', 'vedika', 'veena', 'vibha', 'vidhi', 'vidya', 'vijaylaxmi',
  'vineeta', 'vinita', 'vishakha', 'vrinda', 'yamini', 'yashasvi', 'yashika',
  'yashvi', 'yogita', 'yukti', 'zara', 'zoya', 'anam', 'bushra', 'diya',
  'eshaanvi', 'faiza', 'gaurangi', 'heer', 'inaya', 'jia', 'kashvi', 'kimaya',
  'lavina', 'mahira', 'mehr', 'mira', 'mysha', 'nayantara', 'nimisha', 'parineeti',
  'prisha', 'rabia', 'reeva', 'riya', 'ruhi', 'saina', 'sarah', 'sara', 'sehar',
  'shanvi', 'sheena', 'shehnaz', 'shyla', 'siddhika', 'siya', 'sucheta', 'tara',
  'tiya', 'urvi', 'vanya', 'yashica',
]);

const MALE_FIRST_NAMES = new Set([
  'aakash', 'aarav', 'aarush', 'aaryan', 'aashish', 'abhay', 'abhinav',
  'abhishek', 'achyut', 'adarsh', 'aditya', 'advait', 'aftab', 'ajay', 'ajit',
  'akash', 'akhil', 'akhilesh', 'akshat', 'akshay', 'alok', 'aman', 'amar',
  'amardeep', 'amit', 'amitabh', 'amrit', 'anand', 'aniket', 'anil', 'animesh',
  'anirudh', 'aniruddh', 'ankit', 'ankur', 'anmol', 'ansh', 'anshul',
  'anshuman', 'anuj', 'anup', 'anupam', 'anurag', 'arav', 'arbaz', 'arjun',
  'armaan', 'arman', 'arnav', 'arpit', 'arun', 'arvind', 'aryan', 'ashish',
  'ashok', 'ashutosh', 'ashwani', 'ashwin', 'asif', 'atharv', 'atharva', 'atul',
  'avinash', 'ayush', 'ayushman', 'azhar', 'badal', 'balaji', 'bhanu', 'bharat',
  'bhaskar', 'bhavesh', 'bhupender', 'bhupendra', 'bhupesh', 'brijesh',
  'chaitanya', 'chandan', 'chandra', 'chandresh', 'chetan', 'chirag', 'daksh',
  'danish', 'darshan', 'deepak', 'deepanshu', 'dev', 'devansh', 'devender',
  'devendra', 'dhairya', 'dharmender', 'dharmendra', 'dheeraj', 'dhiraj',
  'dhruv', 'digvijay', 'dilip', 'dinesh', 'dipanshu', 'divyansh', 'dushyant',
  'ekansh', 'eshan', 'faizan', 'farhan', 'gagan', 'ganesh', 'gaurav', 'gautam',
  'girish', 'gopal', 'govind', 'gulshan', 'gunjan' /* overridden below if needed */,
  'gyan', 'hardik', 'hari', 'harish', 'harsh', 'harshit', 'harshvardhan',
  'hemant', 'himanshu', 'hitesh', 'hrithik', 'imran', 'inder', 'ishaan',
  'ishan', 'jagdish', 'jai', 'jaidev', 'jatin', 'jay', 'jayant', 'jayesh',
  'jitender', 'jitendra', 'junaid', 'kabir', 'kailash', 'kamal', 'kamlesh',
  'kanha', 'kapil', 'karan', 'karthik', 'kartik', 'kartikeya', 'kashif',
  'kaushal', 'kaushik', 'keshav', 'khalid', 'kishan', 'kishore', 'krishan',
  'krishna', 'kshitij', 'kuldeep', 'kunal', 'kush', 'kushagra', 'laksh',
  'lakshay', 'lakshya', 'lalit', 'lokesh', 'lovish', 'madhav', 'mahendra',
  'mahesh', 'manan', 'manav', 'mangal', 'manish', 'manoj', 'mayank', 'mehul',
  'milind', 'mohit', 'mukesh', 'mukul', 'nadeem', 'nagesh', 'nakul', 'naman',
  'narendra', 'naresh', 'naveen', 'navin', 'neeraj', 'nikhil', 'nilay', 'niraj',
  'nishant', 'nitesh', 'nitin', 'nitish', 'om', 'omkar', 'pankaj', 'paras',
  'pardeep', 'paresh', 'parmod', 'parth', 'partha', 'pavan', 'pawan', 'piyush',
  'prabhakar', 'prabhat', 'pradeep', 'prafull', 'prakhar', 'pramod', 'pranav',
  'prasanna', 'prashant', 'prateek', 'pratham', 'pratik', 'praveen', 'pravin',
  'prem', 'prince', 'priyanshu', 'pulkit', 'puneet', 'punit', 'pushkar',
  'rachit', 'raghav', 'rahul', 'raj', 'rajan', 'rajat', 'rajeev', 'rajender',
  'rajendra', 'rajesh', 'rajiv', 'rakesh', 'ram', 'raman', 'ramesh', 'ranbir',
  'randeep', 'ranjan', 'ranveer', 'ravi', 'ravinder', 'ravindra', 'rishabh',
  'rishi', 'ritesh', 'ritik', 'robin', 'rohan', 'rohit', 'ronak', 'ronit',
  'roshan', 'rudra', 'rupesh', 'sachin', 'sagar', 'sahil', 'sajid', 'sameer',
  'samir', 'sandeep', 'sanjay', 'sanjeev', 'sankalp', 'sanket', 'santosh',
  'sarthak', 'sarvesh', 'satish', 'satyam', 'saurabh', 'shaan', 'shahrukh',
  'shailendra', 'shailesh', 'shakib', 'shakti', 'shantanu', 'sharad',
  'shashank', 'shaurya', 'shekhar', 'shiv', 'shivam', 'shivendra', 'shlok',
  'shrey', 'shreyas', 'shubham', 'siddharth', 'siddhartha', 'sikandar',
  'sohail', 'somesh', 'sooraj', 'sparsh', 'subham', 'sudhanshu', 'sudhir',
  'sujal', 'sumit', 'sundar', 'sunil', 'sunny', 'suraj', 'surendra', 'suresh',
  'suryansh', 'sushant', 'sushil', 'swapnil', 'tanishq', 'tanmay', 'tarun',
  'tej', 'tejas', 'tushar', 'uday', 'udit', 'ujjwal', 'umesh', 'utkarsh',
  'vaibhav', 'vansh', 'varun', 'ved', 'vedant', 'vickey', 'vicky', 'vikas',
  'vikash', 'vikram', 'vikrant', 'vimal', 'vinay', 'vineet', 'vinod', 'vipin',
  'vipul', 'viraj', 'virat', 'virender', 'virendra', 'vishal', 'vivek', 'yash',
  'yashwant', 'yogender', 'yogesh', 'yuvraj', 'zeeshan', 'adnan', 'armaan',
  'ayan', 'ayaan', 'dhruvil', 'harshil', 'hriday', 'kavyansh', 'madhur',
  'naksh', 'nihal', 'nirbhay', 'parthiv', 'prayag', 'raunak', 'rehan',
  'reyansh', 'rudraksh', 'samar', 'samarth', 'siddhant', 'tanish', 'vishwas',
  'yatharth', 'yug',
]);
// Keep Gunjan strictly female-leaning / ambiguous out of MALE_FIRST_NAMES
MALE_FIRST_NAMES.delete('gunjan');

const AMBIGUOUS_NAMES = new Set([
  'harpreet', 'gurpreet', 'manpreet', 'jaspreet', 'navpreet', 'simranpreet',
  'mandeep', 'navdeep', 'sandeep', 'amandeep', 'kuldeep', 'kiran', 'pranjal',
  'parveen', 'happy', 'love', 'lucky', 'nikki', 'sony', 'chotu', 'sonu',
]);

function normalizeNameTokens(name) {
  return String(name || '')
    .toLowerCase()
    .replace(/[^a-z\s]/g, ' ')
    .split(/\s+/)
    .filter((t) => t.length > 0 && !TITLE_TOKENS.has(t));
}

export function inferAvatarGroup(name) {
  const tokens = normalizeNameTokens(name);
  if (tokens.length === 0) return 'any';

  const first = tokens[0];

  // Explicit gendered name tokens anywhere in the full name
  for (const tok of tokens) {
    if (FEMALE_EXPLICIT_TOKENS.has(tok)) return 'girl';
  }

  // Exact first-name match takes highest priority
  if (!AMBIGUOUS_NAMES.has(first)) {
    if (FEMALE_FIRST_NAMES.has(first)) return 'girl';
    if (MALE_FIRST_NAMES.has(first)) return 'boy';
  }

  // Check remaining non-surname tokens (middle names like "Kumar" / "Kaur")
  for (let i = 1; i < tokens.length; i++) {
    const tok = tokens[i];
    if (MALE_EXPLICIT_TOKENS.has(tok)) return 'boy';
  }
  if (tokens.length > 1 && tokens.includes('singh') && AMBIGUOUS_NAMES.has(first)) {
    return 'boy';
  }

  // Careful Indian first-name suffix heuristics (only when dictionary misses)
  if (!AMBIGUOUS_NAMES.has(first) && first.length >= 4) {
    if (
      /(kumari|devi|wati|vathi|priya|laxmi|lakshmi|lata|mala|bala|shree|isha|ika|ita|iya|anya|anshi|ushi|ini|eeta|esha|angi|nisha|riti|shri)$/.test(
        first
      )
    ) {
      return 'girl';
    }
    if (
      /(ansh|endra|inder|esh|ish|raj|veer|vir|kant|nath|vardhan|shekhar|shankar|prakash|deepak|bhushan|mohan|narayan|dutt)$/.test(
        first
      )
    ) {
      return 'boy';
    }
  }

  if (tokens.length > 1 && tokens.includes('singh')) return 'boy';
  return 'any';
}

function hashEnrollment(enrollmentNo) {
  const str = String(enrollmentNo || '');
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = (hash * 31 + str.charCodeAt(i)) % 1e4;
  }
  return Math.abs(hash);
}

export function deterministicAvatarId(enrollmentNo, name) {
  const group = inferAvatarGroup(name);
  const hash = hashEnrollment(enrollmentNo);
  if (group === 'girl') {
    return GIRL_AVATARS[hash % GIRL_AVATARS.length].id;
  }
  if (group === 'boy') {
    return BOY_AVATARS[hash % BOY_AVATARS.length].id;
  }
  return PRESET_AVATARS[hash % PRESET_AVATARS.length].id;
}

export function resolveAvatarId(avatarId, enrollmentNo, name, avatarCustom = false) {
  const hasValidId =
    typeof avatarId === 'number' && Number.isFinite(avatarId) && avatarId >= 0;

  if (avatarCustom && hasValidId) {
    return Math.round(avatarId) % PRESET_AVATARS.length;
  }

  const group = inferAvatarGroup(name);
  if (hasValidId) {
    const idx = Math.round(avatarId) % PRESET_AVATARS.length;
    const candidate = PRESET_AVATARS[idx];
    if (group === 'any' || !candidate || candidate.group === group) {
      return idx;
    }
    // Legacy auto-hashed avatar mismatches the student's name — correct it
    return deterministicAvatarId(enrollmentNo, name);
  }

  return deterministicAvatarId(enrollmentNo, name);
}

export function getAvatarPreset(avatarId, enrollmentNo, name, avatarCustom = false) {
  const idx = resolveAvatarId(avatarId, enrollmentNo, name, avatarCustom);
  return PRESET_AVATARS[idx] ?? PRESET_AVATARS[0];
}
