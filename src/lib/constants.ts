export const KERALA_DISTRICTS = [
  'Thiruvananthapuram',
  'Kollam',
  'Pathanamthitta',
  'Alappuzha',
  'Kottayam',
  'Idukki',
  'Ernakulam',
  'Thrissur',
  'Palakkad',
  'Malappuram',
  'Kozhikode',
  'Wayanad',
  'Kannur',
  'Kasaragod',
] as const;

export const INTEREST_OPTIONS = [
  'Mollywood',
  'Cooking',
  'Travel',
  'Cricket',
  'Football',
  'Music',
  'Dancing',
  'Reading',
  'Photography',
  'Houseboats',
  'Beach trips',
  'Toddy shop dates',
  'Kathakali',
  'Fitness',
  'Startups',
  'Sadhyam & food',
  'Onam vibes',
  'Tech',
] as const;

export const GENDERS: { value: 'man' | 'woman' | 'other'; label: string }[] = [
  { value: 'woman', label: 'Woman' },
  { value: 'man', label: 'Man' },
  { value: 'other', label: 'Other' },
];

export const OPPREF: Record<'man' | 'woman' | 'other', 'man' | 'woman' | 'other'> = {
  man: 'woman',
  woman: 'man',
  other: 'other',
};
