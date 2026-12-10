import { LostFoundItem } from '../types';

export const SAMPLE_ITEMS: LostFoundItem[] = [
  {
    id: 'item-1',
    type: 'lost',
    title: 'Apple AirPods Pro (2nd Gen) in White Case',
    category: 'Electronics',
    description: 'Lost in a white charging case with a small yellow Pikachu sticker on the front lid. Right earbud might be at 40% battery. Has my name engraved on the back.',
    date: '2026-10-24',
    time: '15:30',
    location: 'Science & Engineering Library, 3rd Floor Silent Study Cubicle #14',
    campusZone: 'North Campus',
    imageUrl: 'https://images.unsplash.com/photo-1600294037681-c80b4cb5b434?auto=format&fit=crop&w=800&q=80',
    status: 'active',
    rewardBounty: '$25 + Free Coffee',
    contact: {
      name: 'Maya Lin',
      email: 'maya.lin@university.edu',
      phone: '(555) 234-8901',
      studentId: 'ST-90281',
      preferredContact: 'phone',
      departmentOrDorm: 'Computer Science, Birch Hall 4B'
    },
    createdAt: Date.now() - 1000 * 60 * 60 * 28 // 28 hours ago
  },
  {
    id: 'item-2',
    type: 'found',
    title: 'Teal Hydro Flask 32oz Wide Mouth with National Park Stickers',
    category: 'Water Bottles',
    description: 'Found on the bench right outside Gym Weight Room. Covered with Zion and Yosemite stickers, slight dent on bottom rim. Contains ice water.',
    date: '2026-10-25',
    time: '09:15',
    location: 'Campus Recreation Center, Bench near Locker Rooms',
    campusZone: 'Sports Complex',
    imageUrl: 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?auto=format&fit=crop&w=800&q=80',
    status: 'active',
    currentHoldingLocation: 'Left with Front Desk Staff at Rec Center (Ask for Marcus)',
    verificationQuestion: 'What is the sticker located directly below the cap ring?',
    contact: {
      name: 'Devon Vance',
      email: 'devon.v@university.edu',
      phone: '(555) 345-6712',
      preferredContact: 'email',
      departmentOrDorm: 'Kinesiology'
    },
    createdAt: Date.now() - 1000 * 60 * 60 * 18 // 18 hours ago
  },
  {
    id: 'item-3',
    type: 'found',
    title: 'University Student ID Card & Blue Transit Pass',
    category: 'ID & Cards',
    description: 'Student ID card belonging to "Jordan Blake" (Dept. of Mechanical Engineering) along with a blue city transit clipper card in a clear plastic lanyard holder.',
    date: '2026-10-25',
    time: '12:40',
    location: 'Student Union Dining Hall, Table by Panda Express',
    campusZone: 'Central Quad',
    imageUrl: 'https://images.unsplash.com/photo-1589330694653-dad6d3240a2b?auto=format&fit=crop&w=800&q=80',
    status: 'active',
    currentHoldingLocation: 'Deposited at Student Union Information & Lost Desk, Box #4',
    contact: {
      name: 'Samantha Gomez',
      email: 's.gomez@university.edu',
      phone: '(555) 890-1234',
      preferredContact: 'email',
      departmentOrDorm: 'Student Union Staff'
    },
    createdAt: Date.now() - 1000 * 60 * 60 * 12 // 12 hours ago
  },
  {
    id: 'item-4',
    type: 'lost',
    title: 'Texas Instruments TI-84 Plus CE Graphing Calculator',
    category: 'Electronics',
    description: 'Black TI-84 Plus CE with silver slide cover. Essential for my upcoming Calc 3 midterm this Wednesday! Slide cover has silver marker initials "K.R." on inner face.',
    date: '2026-10-23',
    time: '11:00',
    location: 'Physics & Math Lecture Hall 150, Row G seat 12',
    campusZone: 'South Campus',
    imageUrl: 'https://images.unsplash.com/photo-1594980596870-8aa52a78d8cd?auto=format&fit=crop&w=800&q=80',
    status: 'active',
    rewardBounty: '$20 Cash Reward',
    contact: {
      name: 'Karan Rao',
      email: 'karan.rao@university.edu',
      phone: '(555) 432-8765',
      studentId: 'ST-88123',
      preferredContact: 'any',
      departmentOrDorm: 'Electrical Engineering'
    },
    createdAt: Date.now() - 1000 * 60 * 60 * 45 // 45 hours ago
  },
  {
    id: 'item-5',
    type: 'found',
    title: 'Toyota Car Key Fob with Braided Blue Lanyard & Dorm Key #314',
    category: 'Keys & Fobs',
    description: 'Set of 3 keys including a modern Toyota push-to-start fob, a brass dorm key stamped #314, and a mini LED flashlight on a navy blue woven paracord lanyard.',
    date: '2026-10-25',
    time: '17:20',
    location: 'North Campus Commuter Parking Lot B, Near EV Charging Bay 4',
    campusZone: 'North Campus',
    imageUrl: 'https://images.unsplash.com/photo-1582139329536-e7284fece509?auto=format&fit=crop&w=800&q=80',
    status: 'active',
    currentHoldingLocation: 'Safely kept by Finder; ready to meet outside North Hall security office',
    verificationQuestion: 'What color is the miniature keychain flashlight attached?',
    contact: {
      name: 'Tyler Brooks',
      email: 'tbrooks@university.edu',
      phone: '(555) 678-9012',
      preferredContact: 'phone',
      departmentOrDorm: 'Business Admin, Maple Hall'
    },
    createdAt: Date.now() - 1000 * 60 * 60 * 8 // 8 hours ago
  },
  {
    id: 'item-6',
    type: 'lost',
    title: 'Patagonia Refugio 26L Black Backpack',
    category: 'Bags & Backpacks',
    description: 'Matte black backpack containing a spiral linear algebra notebook, gray USB-C laptop charger, and a beige beanie in the front pocket. Left on bench after study group.',
    date: '2026-10-24',
    time: '18:45',
    location: 'Engineering Quad Plaza, Concrete Bench between Towers 1 & 2',
    campusZone: 'South Campus',
    imageUrl: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=800&q=80',
    status: 'active',
    rewardBounty: '$30 reward',
    contact: {
      name: 'Chloe Zhang',
      email: 'chloe.z@university.edu',
      phone: '(555) 876-5432',
      preferredContact: 'any',
      departmentOrDorm: 'Bioengineering'
    },
    createdAt: Date.now() - 1000 * 60 * 60 * 22
  },
  {
    id: 'item-7',
    type: 'found',
    title: 'Sony WH-1000XM4 Noise Canceling Headphones (Silver)',
    category: 'Electronics',
    description: 'Found inside the original hard zipper carrying case left on a round table near the coffee cart. Very clean condition, includes aux cable and airline adapter.',
    date: '2026-10-25',
    time: '16:00',
    location: 'Main University Library 1st Floor Cafe Seating Area',
    campusZone: 'Central Quad',
    imageUrl: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80',
    status: 'active',
    currentHoldingLocation: 'Checked into Main Library Circulation Security Locker Desk',
    verificationQuestion: 'What name is programmed as the Bluetooth device nickname when powered on?',
    contact: {
      name: 'Library Circulation Services',
      email: 'library-lostfound@university.edu',
      phone: '(555) 998-1000',
      preferredContact: 'email',
      departmentOrDorm: 'Main Campus Library'
    },
    createdAt: Date.now() - 1000 * 60 * 60 * 10
  },
  {
    id: 'item-8',
    type: 'lost',
    title: 'Prescription Ray-Ban Clubmaster Eyeglasses in Brown Case',
    category: 'Accessories & Jewelry',
    description: 'Tortoise shell and gold frame Ray-Ban glasses with strong prescription lenses. Left inside lecture hall after PSYCH 101 seminar.',
    date: '2026-10-22',
    time: '14:15',
    location: 'Social Sciences Auditorium Hall B',
    campusZone: 'South Campus',
    imageUrl: 'https://images.unsplash.com/photo-1572635196237-14b3f281503f?auto=format&fit=crop&w=800&q=80',
    status: 'returned', // Example returned item to show high success metrics!
    contact: {
      name: 'Liam O’Connor',
      email: 'liam.oc@university.edu',
      phone: '(555) 654-3210',
      preferredContact: 'email',
      departmentOrDorm: 'Psychology'
    },
    createdAt: Date.now() - 1000 * 60 * 60 * 72
  },
  {
    id: 'item-9',
    type: 'found',
    title: 'Blue Champion University Campus Hoodie (Size M)',
    category: 'Clothing & Apparel',
    description: 'Navy blue heavyweight college athletic department hoodie. Clean, smells like laundry detergent. Found on elliptical #12.',
    date: '2026-10-24',
    time: '20:10',
    location: 'Intramural Sports Pavilion, 2nd floor cardio deck',
    campusZone: 'Sports Complex',
    imageUrl: 'https://images.unsplash.com/photo-1556905055-8f358a7a47b2?auto=format&fit=crop&w=800&q=80',
    status: 'returned',
    currentHoldingLocation: 'Reunited via FoundR at Pavilion front lobby!',
    contact: {
      name: 'Coach Daniels / Staff',
      email: 'rec-staff@university.edu',
      preferredContact: 'email'
    },
    createdAt: Date.now() - 1000 * 60 * 60 * 50
  }
];

export const CAMPUS_ZONES = [
  'Central Quad',
  'North Campus',
  'South Campus',
  'Dormitories',
  'Sports Complex',
  'Off-Campus Nearby'
] as const;

export const CATEGORIES: { name: LostFoundItem['category']; icon: string; count?: number }[] = [
  { name: 'Electronics', icon: 'Laptop' },
  { name: 'ID & Cards', icon: 'CreditCard' },
  { name: 'Keys & Fobs', icon: 'Key' },
  { name: 'Bags & Backpacks', icon: 'Backpack' },
  { name: 'Books & Notes', icon: 'BookOpen' },
  { name: 'Clothing & Apparel', icon: 'Shirt' },
  { name: 'Accessories & Jewelry', icon: 'Watch' },
  { name: 'Water Bottles', icon: 'Coffee' },
  { name: 'Sports & Gear', icon: 'Dumbbell' },
  { name: 'Other', icon: 'Package' }
];

export const PRESET_IMAGE_OPTIONS = [
  { label: 'AirPods / Earbuds', url: 'https://images.unsplash.com/photo-1600294037681-c80b4cb5b434?auto=format&fit=crop&w=800&q=80' },
  { label: 'Laptop / MacBook', url: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=800&q=80' },
  { label: 'Backpack / Bag', url: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=800&q=80' },
  { label: 'Keys / Keychain', url: 'https://images.unsplash.com/photo-1582139329536-e7284fece509?auto=format&fit=crop&w=800&q=80' },
  { label: 'Water Bottle', url: 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?auto=format&fit=crop&w=800&q=80' },
  { label: 'Headphones', url: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80' },
  { label: 'ID / Wallet', url: 'https://images.unsplash.com/photo-1589330694653-dad6d3240a2b?auto=format&fit=crop&w=800&q=80' },
  { label: 'Calculator / Math', url: 'https://images.unsplash.com/photo-1594980596870-8aa52a78d8cd?auto=format&fit=crop&w=800&q=80' },
  { label: 'Glasses / Sunglasses', url: 'https://images.unsplash.com/photo-1572635196237-14b3f281503f?auto=format&fit=crop&w=800&q=80' },
  { label: 'Jacket / Hoodie', url: 'https://images.unsplash.com/photo-1556905055-8f358a7a47b2?auto=format&fit=crop&w=800&q=80' },
  { label: 'Notebook / Textbook', url: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=800&q=80' },
  { label: 'General / Package', url: 'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=800&q=80' }
];
