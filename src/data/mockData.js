export const MOCK_USERS = [
  { id:'u1', email:'admin@medicamp.in',       password:'admin123',  role:'admin' },
  { id:'u2', email:'dr.sharma@medicamp.in',   password:'doc123',    role:'doctor',      doctorId:'d1' },
  { id:'u3', email:'dr.patel@medicamp.in',    password:'doc123',    role:'doctor',      doctorId:'d2' },
  { id:'u4', email:'dr.khan@medicamp.in',     password:'doc123',    role:'doctor',      doctorId:'d3' },
  { id:'u5', email:'dr.mehta@medicamp.in',    password:'doc123',    role:'doctor',      doctorId:'d4' },
  { id:'u6', email:'sunshine@school.com',     password:'school123', role:'institution', institutionId:'i1' },
  { id:'u7', email:'cityhospital@health.com', password:'hosp123',   role:'institution', institutionId:'i2' },
  { id:'u8', email:'parent.arjun@gmail.com',  password:'parent123', role:'patient',     patientId:'p1' },
];

export const MOCK_DOCTORS = [
  { id:'d1', name:'Dr. Priya Sharma',  specialty:'dental',       dept:'Dental',           phone:'9876500001', email:'dr.sharma@medicamp.in', status:'active',   casesToday:8,  totalCases:142 },
  { id:'d2', name:'Dr. Rohan Patel',   specialty:'ent',           dept:'ENT',              phone:'9876500002', email:'dr.patel@medicamp.in',  status:'active',   casesToday:6,  totalCases:98  },
  { id:'d3', name:'Dr. Sara Khan',     specialty:'ophthalmology', dept:'Ophthalmology',    phone:'9876500003', email:'dr.khan@medicamp.in',   status:'active',   casesToday:7,  totalCases:115 },
  { id:'d4', name:'Dr. Amit Mehta',    specialty:'general',       dept:'General Medicine', phone:'9876500004', email:'dr.mehta@medicamp.in',  status:'active',   casesToday:5,  totalCases:203 },
  { id:'d5', name:'Dr. Nisha Reddy',   specialty:'blood',         dept:'Blood / Lab',      phone:'9876500005', email:'dr.reddy@medicamp.in',  status:'active',   casesToday:10, totalCases:176 },
  { id:'d6', name:'Dr. Vikram Joshi',  specialty:'dermatology',   dept:'Dermatology',      phone:'9876500006', email:'dr.joshi@medicamp.in',  status:'inactive', casesToday:0,  totalCases:67  },
  { id:'d7', name:'Dr. Anjali Singh',  specialty:'orthopedics',   dept:'Orthopedics',      phone:'9876500007', email:'dr.asingh@medicamp.in', status:'active',   casesToday:4,  totalCases:89  },
];

export const MOCK_INSTITUTIONS = [
  { id:'i1', name:'Sunshine Public School',  type:'school',   contact:'principal@sunshine.edu', city:'Delhi', totalEnrolled:10, classes:['5-A','6-A','6-B','7-A','7-B','8-A','8-B','9-A','9-B','10-A'] },
  { id:'i2', name:'City Community Hospital', type:'hospital', contact:'admin@cityhospital.com',  city:'Delhi', totalEnrolled:4,  classes:[] },
];

export const MOCK_PATIENTS = [
  { id:'p1',  name:'Arjun Mehta',  age:13, gender:'M', class:'8-A',  institutionId:'i1', parentName:'Suresh Mehta',  contact:'9876543210', status:'done',        specialtiesDone:['dental','ent','ophthalmology'], assignedSpecialties:['dental','ent','ophthalmology'], assignedDoctors:{ dental:'d1', ent:'d2', ophthalmology:'d3' }, sessionId:'s1', enrolledOn:'2026-06-18' },
  { id:'p15', name:'Kiran Mehta',  age:11, gender:'F', class:'6-A',  institutionId:'i1', parentName:'Suresh Mehta',  contact:'9876543210', status:'pending',     specialtiesDone:[],                                 assignedSpecialties:['dental','general'],               assignedDoctors:{},                                    sessionId:'s1', enrolledOn:'2026-06-18' },
  { id:'p2',  name:'Priya Singh',  age:12, gender:'F', class:'7-B',  institutionId:'i1', parentName:'Meena Singh',   contact:'9876543211', status:'done',        specialtiesDone:['dental','ophthalmology'],         assignedSpecialties:['dental','ophthalmology'],         assignedDoctors:{ dental:'d1', ophthalmology:'d3' },   sessionId:'s1', enrolledOn:'2026-06-18' },
  { id:'p3',  name:'Rahul Verma',  age:14, gender:'M', class:'9-A',  institutionId:'i1', parentName:'Kamal Verma',   contact:'9876543212', status:'in-progress', specialtiesDone:['dental'],                         assignedSpecialties:['dental','ent','general'],         assignedDoctors:{ dental:'d1', ent:'d2', general:'d4' }, sessionId:'s1', enrolledOn:'2026-06-18' },
  { id:'p4',  name:'Sneha Gupta',  age:11, gender:'F', class:'6-C',  institutionId:'i1', parentName:'Rita Gupta',    contact:'9876543213', status:'pending',     specialtiesDone:[],                                 assignedSpecialties:[],                                 assignedDoctors:{},                                    sessionId:'s1', enrolledOn:'2026-06-19' },
  { id:'p5',  name:'Karan Joshi',  age:15, gender:'M', class:'10-A', institutionId:'i1', parentName:'Dinesh Joshi',  contact:'9876543214', status:'pending',     specialtiesDone:[],                                 assignedSpecialties:[],                                 assignedDoctors:{},                                    sessionId:'s1', enrolledOn:'2026-06-19' },
  { id:'p6',  name:'Aisha Malik',  age:12, gender:'F', class:'7-A',  institutionId:'i1', parentName:'Farhan Malik',  contact:'9876543215', status:'done',        specialtiesDone:['dental','ent'],                   assignedSpecialties:['dental','ent'],                   assignedDoctors:{ dental:'d1', ent:'d2' },             sessionId:'s1', enrolledOn:'2026-06-18' },
  { id:'p7',  name:'Dev Sharma',   age:13, gender:'M', class:'8-B',  institutionId:'i1', parentName:'Vijay Sharma',  contact:'9876543216', status:'done',        specialtiesDone:['ophthalmology','general'],         assignedSpecialties:['ophthalmology','general'],         assignedDoctors:{ ophthalmology:'d3', general:'d4' },  sessionId:'s1', enrolledOn:'2026-06-18' },
  { id:'p8',  name:'Nisha Rao',    age:14, gender:'F', class:'9-B',  institutionId:'i1', parentName:'Sunil Rao',     contact:'9876543217', status:'pending',     specialtiesDone:[],                                 assignedSpecialties:[],                                 assignedDoctors:{},                                    sessionId:'s1', enrolledOn:'2026-06-20' },
  { id:'p9',  name:'Mohit Tiwari', age:11, gender:'M', class:'6-A',  institutionId:'i1', parentName:'Rakesh Tiwari', contact:'9876543218', status:'done',        specialtiesDone:['dental','blood'],                 assignedSpecialties:['dental','blood'],                 assignedDoctors:{ dental:'d1', blood:'d5' },           sessionId:'s1', enrolledOn:'2026-06-18' },
  { id:'p10', name:'Ananya Das',   age:10, gender:'F', class:'5-A',  institutionId:'i1', parentName:'Biplab Das',    contact:'9876543219', status:'pending',     specialtiesDone:[],                                 assignedSpecialties:[],                                 assignedDoctors:{},                                    sessionId:'s1', enrolledOn:'2026-06-20' },
  { id:'p11', name:'Ramesh Kumar', age:45, gender:'M', class:null,   institutionId:'i2', parentName:null,            contact:'9876543220', status:'done',        specialtiesDone:['general','blood'],                assignedSpecialties:['general','blood'],                assignedDoctors:{ general:'d4', blood:'d5' },          sessionId:'s2', enrolledOn:'2026-06-21' },
  { id:'p12', name:'Sunita Devi',  age:38, gender:'F', class:null,   institutionId:'i2', parentName:null,            contact:'9876543221', status:'in-progress', specialtiesDone:['general'],                        assignedSpecialties:['general','blood'],                assignedDoctors:{ general:'d4', blood:'d5' },          sessionId:'s2', enrolledOn:'2026-06-21' },
  { id:'p13', name:'Abdul Hamid',  age:52, gender:'M', class:null,   institutionId:'i2', parentName:null,            contact:'9876543222', status:'pending',     specialtiesDone:[],                                 assignedSpecialties:[],                                 assignedDoctors:{},                                    sessionId:'s2', enrolledOn:'2026-06-22' },
  { id:'p14', name:'Geeta Pillai', age:29, gender:'F', class:null,   institutionId:'i2', parentName:null,            contact:'9876543223', status:'done',        specialtiesDone:['dermatology','blood'],            assignedSpecialties:['dermatology','blood'],            assignedDoctors:{ dermatology:'d6', blood:'d5' },      sessionId:'s2', enrolledOn:'2026-06-21' },
];

export const MOCK_REPORTS = [
  {
    id:'r1', patientId:'p1', doctorId:'d1', specialty:'dental', sessionId:'s1', date:'2026-06-20',
    formData:{
      chiefComplaint:'Tooth pain in lower right region, sensitivity to cold',
      findings:['Caries','Plaque buildup'],
      diagnosis:'Dental Caries',
      prescription:[
        { medicine:'Chlorhexidine Mouthwash 0.2%', dosage:'10ml',     frequency:'Twice daily',  duration:'7 days' },
        { medicine:'Ibuprofen 200mg',               dosage:'1 tablet', frequency:'After meals',  duration:'3 days' },
      ],
      referral:null,
      nextVisit:'2026-09-20',
      notes:'Sealant recommended on 36 and 46. Advised to reduce sugar intake.',
    },
    sharedWithPatient:true,
  },
  {
    id:'r2', patientId:'p1', doctorId:'d2', specialty:'ent', sessionId:'s1', date:'2026-06-20',
    formData:{
      chiefComplaint:'Occasional ear pain, muffled hearing in left ear for 2 weeks',
      earFindings:['Wax buildup'],
      noseFindings:['Normal'],
      throatFindings:['Normal'],
      hearingTest:'Mild loss',
      diagnosis:'Otitis Media',
      prescription:[ { medicine:'Otrivin Nasal Drops', dosage:'2 drops', frequency:'Three times daily', duration:'5 days' } ],
      referral:null,
      nextVisit:'2026-08-20',
      notes:'Ear wax removed. Advised to keep ear dry.',
    },
    sharedWithPatient:true,
  },
  {
    id:'r3', patientId:'p1', doctorId:'d3', specialty:'ophthalmology', sessionId:'s1', date:'2026-06-20',
    formData:{
      chiefComplaint:'Difficulty reading blackboard, squinting since 3 months',
      visionRight:'6/12',
      visionLeft:'6/9',
      colorVision:'Normal',
      eyeFindings:['Refractive error'],
      diagnosis:'Myopia',
      glassesRecommended:true,
      prescription:[],
      referral:'Refer to ophthalmology specialist for glasses prescription',
      nextVisit:'2026-09-20',
      notes:'Parents advised to get corrective glasses within 2 weeks.',
    },
    sharedWithPatient:true,
  },
  {
    id:'r4', patientId:'p11', doctorId:'d4', specialty:'general', sessionId:'s2', date:'2026-06-22',
    formData:{
      chiefComplaint:'Fatigue, mild breathlessness on exertion since 1 month',
      vitals:{ bp:'138/88', pulse:'82', temp:'98.6', weight:'78kg', height:'172cm', bmi:'26.4' },
      systemicFindings:['Anaemia'],
      diagnosis:'Anaemia — investigate further',
      prescription:[ { medicine:'Ferrous Sulphate 200mg', dosage:'1 tablet', frequency:'Once daily', duration:'30 days' } ],
      labTestsAdvised:['CBC','Blood Sugar (Fasting)','Lipid Profile'],
      referral:null,
      nextVisit:'2026-07-22',
      notes:'BP mildly elevated. Diet counselling done.',
    },
    sharedWithPatient:true,
  },
];

export const MOCK_SESSIONS = [
  { id:'s1', name:'Sunshine School Health Camp — June 2026', type:'school',   date:'2026-06-20', location:'Sunshine Public School, Sector 14, Delhi', institutionId:'i1', doctors:['d1','d2','d3','d4','d5'], specialties:['dental','ent','ophthalmology','general','blood'],  status:'completed', patientsEnrolled:10 },
  { id:'s2', name:'City Hospital Camp — June 22',           type:'hospital', date:'2026-06-22', location:'City Community Hospital, Block A, Delhi',  institutionId:'i2', doctors:['d4','d5','d6'],           specialties:['general','blood','dermatology'],                  status:'completed', patientsEnrolled:4  },
  { id:'s3', name:'Regular Clinic — June 26',               type:'clinic',   date:'2026-06-26', location:'MediCamp Clinic, MG Road, Delhi',          institutionId:null,  doctors:['d1','d2','d3'],           specialties:['dental','ent','ophthalmology'],                   status:'active',    patientsEnrolled:6  },
  { id:'s4', name:'Drive-In Community Camp — July 5',       type:'camp',     date:'2026-07-05', location:'Community Centre, Block B, Delhi',          institutionId:null,  doctors:['d1','d2','d3','d4','d5'], specialties:['dental','ent','ophthalmology','general','blood'],  status:'upcoming',  patientsEnrolled:0  },
];

export const MOCK_ACTIVITY_LOG = [
  { id:'a1', time:'2026-06-26T10:32:00', actor:'Dr. Priya Sharma', action:'submitted report', target:'Arjun Mehta',      detail:'Dental checkup completed',          type:'report'     },
  { id:'a2', time:'2026-06-26T10:15:00', actor:'Admin',            action:'approved patient', target:'Rahul Verma',      detail:'Assigned to Dental, ENT, General',  type:'approval'   },
  { id:'a3', time:'2026-06-26T09:58:00', actor:'Admin',            action:'added doctor',     target:'Dr. Anjali Singh', detail:'Orthopedics dept',                  type:'doctor'     },
  { id:'a4', time:'2026-06-26T09:41:00', actor:'Sunshine School',  action:'enrolled patient', target:'Ananya Das',       detail:'Class 5-A',                         type:'enrollment' },
  { id:'a5', time:'2026-06-26T09:30:00', actor:'Admin',            action:'created session',  target:'Drive-In Camp — July 5', detail:'5 doctors, 5 specialties',    type:'session'    },
];

export const MOCK_NOTIFICATIONS = [
  { id:'n1', time:'2026-06-26T10:32:00', message:'Dr. Sharma submitted report for Arjun Mehta (Dental)',    type:'report',     read:false },
  { id:'n2', time:'2026-06-26T10:05:00', message:'4 patients are awaiting your approval',                   type:'approval',   read:false },
  { id:'n3', time:'2026-06-26T09:41:00', message:'Sunshine School enrolled 2 new students',                 type:'enrollment', read:true  },
  { id:'n4', time:'2026-06-25T15:20:00', message:'Dr. Khan submitted 3 reports for Ophthalmology',          type:'report',     read:true  },
  { id:'n5', time:'2026-06-25T11:00:00', message:'Drive-In Camp on July 5 — 5 doctors confirmed',           type:'session',    read:true  },
];
