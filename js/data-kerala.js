// =========================================================================
// js/data-kerala.js — Authentic Kerala Reference Data & App Config
// =========================================================================

const CONFIG = {
  APPS_SCRIPT_URL: "https://script.google.com/macros/s/AKfycbxGViUvcNVYW98rpXpOinXFUZtub4eTpS9zJNQd-vH3MYn7GAtzQ7865Dn2VJqxiCKhJQ/exec",

  DISTRICTS: [
    { name: "Thiruvananthapuram", lat: 8.5241, lng: 76.9366, ro: "Regional Office, Kollam", roCode: "RO-KLM" },
    { name: "Kollam", lat: 8.8932, lng: 76.6141, ro: "Regional Office, Kollam", roCode: "RO-KLM" },
    { name: "Pathanamthitta", lat: 9.2648, lng: 76.7870, ro: "Regional Office, Chengannur", roCode: "RO-CGNR" },
    { name: "Alappuzha", lat: 9.4981, lng: 76.3388, ro: "Regional Office, Chengannur", roCode: "RO-CGNR" },
    { name: "Kottayam", lat: 9.5916, lng: 76.5222, ro: "Regional Office, Ernakulam", roCode: "RO-CGNR" },
    { name: "Idukki", lat: 9.8498, lng: 76.9809, ro: "Regional Office, Thrissur", roCode: "RO-EKM" },
    { name: "Ernakulam", lat: 9.9816, lng: 76.2999, ro: "Regional Office, Ernakulam", roCode: "RO-EKM" },
    { name: "Thrissur", lat: 10.5276, lng: 76.2144, ro: "Regional Office, Thrissur", roCode: "RO-TSR" },
    { name: "Palakkad", lat: 10.7867, lng: 76.6548, ro: "Regional Office, Kuttippuram", roCode: "RO-TSR" },
    { name: "Malappuram", lat: 11.0510, lng: 76.0711, ro: "Regional Office, Kuttippuram", roCode: "RO-KTPM" },
    { name: "Kozhikode", lat: 11.2588, lng: 75.7804, ro: "Regional Office, Vadakara", roCode: "RO-KKD" },
    { name: "Wayanad", lat: 11.6854, lng: 76.1320, ro: "Regional Office, Vadakara", roCode: "RO-KKD" },
    { name: "Kannur", lat: 11.8745, lng: 75.3704, ro: "Regional Office, Payyannur", roCode: "RO-PYNR" },
    { name: "Kasaragod", lat: 12.4996, lng: 74.9869, ro: "Regional Office, Payyannur", roCode: "RO-PYNR" }
  ],

  RO_DISTRICTS: ["Kollam", "Alappuzha", "Ernakulam", "Thrissur", "Malappuram", "Kozhikode", "Kannur"],

  REGIONAL_OFFICES: [
    "Kollam",
    "Chengannur",
    "Ernakulam",
    "Thrissur",
    "Kuttippuram",
    "Vadakara",
    "Payyannur"
  ],

  TALUKS_BY_DISTRICT: {
    "Thiruvananthapuram": ["Thiruvananthapuram", "Neyyattinkara", "Kattakada", "Nedumangad", "Chirayinkeezhu", "Varkala"],
    "Kollam": ["Kollam", "Karunagappally", "Kunnathur", "Kottarakkara", "Punalur", "Pathanapuram"],
    "Pathanamthitta": ["Adoor", "Konni", "Kozhencherry", "Ranni", "Mallappally", "Thiruvalla"],
    "Alappuzha": ["Ambalappuzha", "Cherthala", "Karthikappally", "Kuttanad", "Mavelikkara", "Chengannur"],
    "Kottayam": ["Kottayam", "Changanassery", "Vaikom", "Meenachil", "Kanjirappally"],
    "Idukki": ["Thodupuzha", "Devikulam", "Udumbanchola", "Peerumade", "Idukki"],
    "Ernakulam": ["Kanayannur", "Kochi", "Aluva", "Paravur", "Kunnathunad", "Muvattupuzha", "Kothamangalam"],
    "Thrissur": ["Thrissur", "Chavakkad", "Kodungallur", "Mukundapuram", "Chalakudy", "Thalapilly", "Kunnamkulam"],
    "Palakkad": ["Palakkad", "Alathur", "Chittur", "Ottapalam", "Pattambi", "Mannarkkad", "Attappady"],
    "Malappuram": ["Eranad", "Nilambur", "Perinthalmanna", "Tirur", "Tirurangadi", "Ponnani", "Kondotty"],
    "Kozhikode": ["Kozhikode", "Vadakara", "Koyilandy", "Thamarassery"],
    "Wayanad": ["Mananthavady", "Sulthan Bathery", "Vythiri"],
    "Kannur": ["Kannur", "Thalassery", "Taliparamba", "Iritty", "Payyannur"],
    "Kasaragod": ["Kasaragod", "Hosdurg", "Vellarikundu", "Manjeshwaram"]
  },

  URBAN_LOCAL_BODIES: {
    "Thiruvananthapuram": { "Municipal Corporation": ["Thiruvananthapuram"], "Municipality": ["Attingal", "Nedumangad", "Neyyattinkara", "Varkala"] },
    "Kollam": { "Municipal Corporation": ["Kollam"], "Municipality": ["Karunagappally", "Kottarakkara", "Paravur", "Punalur"] },
    "Pathanamthitta": { "Municipal Corporation": [], "Municipality": ["Adoor", "Pandalam", "Pathanamthitta", "Thiruvalla"] },
    "Alappuzha": { "Municipal Corporation": [], "Municipality": ["Alappuzha", "Chengannur", "Cherthala", "Haripad", "Kayamkulam", "Mavelikkara"] },
    "Kottayam": { "Municipal Corporation": [], "Municipality": ["Changanassery", "Erattupetta", "Ettumanoor", "Kottayam", "Pala", "Vaikom"] },
    "Idukki": { "Municipal Corporation": [], "Municipality": ["Kattappana", "Thodupuzha"] },
    "Ernakulam": { "Municipal Corporation": ["Kochi"], "Municipality": ["Aluva", "Angamaly", "Eloor", "Kalamassery", "Koothattukulam", "Kothamangalam", "Maradu", "Muvattupuzha", "North Paravur", "Perumbavoor", "Piravom", "Thrikkakara", "Thripunithura"] },
    "Thrissur": { "Municipal Corporation": ["Thrissur"], "Municipality": ["Chalakudy", "Chavakkad", "Guruvayur", "Irinjalakuda", "Kodungallur", "Kunnamkulam", "Wadakkanchery"] },
    "Palakkad": { "Municipal Corporation": [], "Municipality": ["Cherpulassery", "Chittur-Thathamangalam", "Mannarkkad", "Ottapalam", "Palakkad", "Pattambi", "Shornur"] },
    "Malappuram": { "Municipal Corporation": [], "Municipality": ["Kondotty", "Kottakkal", "Malappuram", "Manjeri", "Nilambur", "Parappanangadi", "Perinthalmanna", "Ponnani", "Tanur", "Tirur", "Tirurangadi", "Valanchery"] },
    "Kozhikode": { "Municipal Corporation": ["Kozhikode"], "Municipality": ["Feroke", "Koduvally", "Koyilandy", "Mukkam", "Payyoli", "Ramanattukara", "Vadakara"] },
    "Wayanad": { "Municipal Corporation": [], "Municipality": ["Kalpetta", "Mananthavady", "Sulthan Bathery"] },
    "Kannur": { "Municipal Corporation": ["Kannur"], "Municipality": ["Anthoor", "Iritty", "Koothuparamba", "Mattannur", "Panoor", "Payyannur", "Sreekandapuram", "Taliparamba", "Thalassery"] },
    "Kasaragod": { "Municipal Corporation": [], "Municipality": ["Kanhangad", "Kasaragod", "Nileshwaram"] }
  },

  DISTRICT_TREASURIES_BY_DISTRICT: {
    "Thiruvananthapuram": ["District Treasury, Thiruvananthapuram", "District Treasury, Nedumangad", "District Treasury, Attingal"],
    "Kollam": ["District Treasury, Kollam", "District Treasury, Kottarakkara"],
    "Pathanamthitta": ["District Treasury, Pathanamthitta"],
    "Alappuzha": ["District Treasury, Alappuzha", "District Treasury, Chengannur"],
    "Kottayam": ["District Treasury, Kottayam", "District Treasury, Pala"],
    "Idukki": ["District Treasury, Painavu (Idukki)", "District Treasury, Thodupuzha"],
    "Ernakulam": ["District Treasury, Ernakulam", "District Treasury, Muvattupuzha", "District Treasury, Mattancherry"],
    "Thrissur": ["District Treasury, Thrissur", "District Treasury, Irinjalakuda"],
    "Palakkad": ["District Treasury, Palakkad", "District Treasury, Ottapalam"],
    "Malappuram": ["District Treasury, Malappuram", "District Treasury, Tirur"],
    "Kozhikode": ["District Treasury, Kozhikode"],
    "Wayanad": ["District Treasury, Kalpetta (Wayanad)"],
    "Kannur": ["District Treasury, Kannur", "District Treasury, Thalassery"],
    "Kasaragod": ["District Treasury, Kasaragod"]
  },

  SCHOOL_CATEGORIES: ["Government", "Aided"],

  COURSES: [
    "Computer Science and IT",
    "Accountancy and Auditing",
    "Civil Construction and Maintenance",
    "Agriculture and Crop Production",
    "Electrical and Domestic Appliances",
    "Medical Laboratory Technician (MLT)",
    "Tourism and Hospitality Management"
  ],

  SCHOOL_ADMIN_DESIGNATIONS: [
    "Principal", "Principal-in-Charge", "Senior Clerk", "Clerk", "Office Attendant", "Lab Technical Assistant"
  ],

  OFFICE_ADMIN_DESIGNATIONS: [
    "Director", "Deputy Director", "Assistant Director",
    "Senior Superintendent", "Junior Superintendent",
    "Senior Clerk", "Clerk", "Typist", "Office Attendant"
  ],

  TEACHING_DESIGNATIONS: [
    "Vocational Teacher (VT)",
    "Non-Vocational Teacher (Sr)",
    "Non-Vocational Teacher (Jr)",
    "Vocational Instructor"
  ],

  NON_VOCATIONAL_SUBJECTS: [
    "English", "General Foundation Course (GFC)", "Physics", "Chemistry",
    "Mathematics", "Biology", "Commerce", "Economics", "History", "Geography",
    "Computer Science", "Accountancy", "Business Studies"
  ],

  STATUSES: [
    "Permanent", "Guest / Daily Wage", "On Deputation", "On Leave", "Additional Charge"
  ],

  SPECIAL_ROLES: [
    "NSS Programme Officer",
    "Career Guidance & Counselling",
    "IT / Portal Coordinator",
    "SPARK / BIMS Handling",
    "Exam Cell",
    "SPC / NCC",
    "PTA / SMC Secretary"
  ],

  BLOOD_GROUPS: ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"],

  GENERAL_QUOTES: [
    "“The best way to predict the future is to create it.” — Peter Drucker",
    "“Small daily improvements over time lead to stunning results.” — Robin Sharma",
    "“Do what you can, with what you have, where you are.” — Theodore Roosevelt",
    "“Success is the sum of small efforts, repeated day in and day out.” — Robert Collier",
    "“Act as if what you do makes a difference. It does.” — William James",
    "“Quality is not an act, it is a habit.” — Aristotle",
    "“Every day may not be good, but there is something good in every day.” — Alice Morse Earle",
    "“Kindness in words creates confidence; kindness in giving creates love.” — Lao Tzu",
    "“Your work is going to fill a large part of your life—make it something you are proud of.”",
    "“Great things are done by a series of small things brought together.” — Vincent van Gogh",
    "“You are never too old to set another goal or to dream a new dream.” — C. S. Lewis",
    "“Happiness is not something ready-made. It comes from your own actions.” — Dalai Lama",
    "“Keep your face always toward the sunshine—and shadows will fall behind you.” — Walt Whitman",
    "“Excellence is doing ordinary things extraordinarily well.” — John W. Gardner",
    "“The secret of getting ahead is getting started.” — Mark Twain"
  ],

  TEACHING_QUOTES: [
    "“Education is the most powerful weapon which you can use to change the world.” — Nelson Mandela",
    "“A good teacher can inspire hope, ignite the imagination, and instill a love of learning.” — Brad Henry",
    "“Teaching is the one profession that creates all other professions.”",
    "“It takes a big heart to help shape little minds.”",
    "“The influence of a great teacher can never be erased.”",
    "“A teacher affects eternity; they can never tell where their influence stops.” — Henry Adams",
    "“Teachers plant seeds of knowledge that grow forever.”",
    "“To teach is to touch a life forever.”",
    "“The art of teaching is the art of assisting discovery.” — Mark Van Doren",
    "“Good teachers know how to bring out the best in students.” — Charles Kuralt",
    "“One book, one pen, one child, and one teacher can change the world.” — Malala Yousafzai",
    "“Teaching kids to count is fine, but teaching them what counts is best.” — Bob Talbert",
    "“Better than a thousand days of diligent study is one day with a great teacher.” — Japanese Proverb",
    "“A great teacher takes a hand, opens a mind, and touches a heart.”",
    "“What a teacher writes on the blackboard of life can never be erased.”"
  ]
};
