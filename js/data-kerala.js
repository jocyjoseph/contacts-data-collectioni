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
    { name: "Kottayam", lat: 9.5916, lng: 76.5222, ro: "Regional Office, Chengannur", roCode: "RO-CGNR" },
    { name: "Idukki", lat: 9.8498, lng: 76.9809, ro: "Regional Office, Ernakulam", roCode: "RO-EKM" },
    { name: "Ernakulam", lat: 9.9816, lng: 76.2999, ro: "Regional Office, Ernakulam", roCode: "RO-EKM" },
    { name: "Thrissur", lat: 10.5276, lng: 76.2144, ro: "Regional Office, Thrissur", roCode: "RO-TSR" },
    { name: "Palakkad", lat: 10.7867, lng: 76.6548, ro: "Regional Office, Thrissur", roCode: "RO-TSR" },
    { name: "Malappuram", lat: 11.0510, lng: 76.0711, ro: "Regional Office, Kuttippuram", roCode: "RO-KTPM" },
    { name: "Kozhikode", lat: 11.2588, lng: 75.7804, ro: "Regional Office, Kozhikode", roCode: "RO-KKD" },
    { name: "Wayanad", lat: 11.6854, lng: 76.1320, ro: "Regional Office, Kozhikode", roCode: "RO-KKD" },
    { name: "Kannur", lat: 11.8745, lng: 75.3704, ro: "Regional Office, Payyannur", roCode: "RO-PYNR" },
    { name: "Kasaragod", lat: 12.4996, lng: 74.9869, ro: "Regional Office, Payyannur", roCode: "RO-PYNR" }
  ],

  // Districts that host a VHSE Regional Office (shown when Institution Type = Regional Office)
  RO_DISTRICTS: ["Kollam", "Alappuzha", "Ernakulam", "Thrissur", "Malappuram", "Kozhikode", "Kannur"],

  // Complete 78 Taluks of Kerala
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

  // All 23 District Treasuries in Kerala (always shown in the District Treasury optgroup)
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

  ADMIN_DESIGNATIONS: [
    "Principal", "Principal-in-Charge", "Director", "Deputy Director",
    "Assistant Director", "Senior Superintendent", "Junior Superintendent",
    "Senior Clerk", "Clerk", "Typist", "Lab Technical Assistant", "Office Attendant"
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

  BLOOD_GROUPS: ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"]
};
