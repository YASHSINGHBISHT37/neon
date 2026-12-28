export const p = [
    { code: "BPO", name: "Bachelor in Prosthetics and Orthotics" },
    { code: "BASLP", name: "Bachelor of Audiology & Speech Language Pathology" },
    { code: "BOT", name: "Bachelor of Occupational Therapy" },

    { code: "BARCH", name: "Bachelor of Architecture" },
    { code: "MARCH", name: "Master of Architecture" },

    { code: "BA", name: "Bachelor of Arts" },
    { code: "BA-JMC", name: "Bachelor of Arts (Journalism & Mass Communication)" },
    { code: "BA-LLB", name: "Integrated Bachelor of Arts - Bachelor of Laws (Honours)" },
    { code: "MA", name: "Master of Arts" },
    { code: "MA-ENG", name: "Master of Arts (English)" },

    { code: "BBA", name: "Bachelor of Business Administration" },
    { code: "BBA-TTM", name: "Bachelor of Business Administration (Tour & Travel Management)" },
    { code: "BBA-LLB", name: "Integrated BBA LLB (Hons)" },
    { code: "MBA", name: "Master of Business Administration" },

    { code: "CERT-ENV", name: "Certificate Courses under School of Environment Management" },

    { code: "BCOM", name: "Bachelor of Commerce" },

    { code: "BCA", name: "Bachelor of Computer Applications" },
    { code: "MCA", name: "Master of Computer Applications" },

    { code: "ITEP", name: "B.A. B.Ed. (Integrated Teacher Education Programme)" },
    { code: "BED", name: "Bachelor of Education" },
    { code: "MED", name: "Master of Education" },
    { code: "PHD-EDU", name: "PhD Education" },

    { code: "LLB", name: "Bachelor of Laws, Three-Year Programme" },
    { code: "LLM-WKD", name: "Master of Laws - Weekend Programme" },
    { code: "LLM", name: "Master of Laws" },

    { code: "MBBS", name: "Bachelor of Medicine and Bachelor of Surgery" },
    { code: "MD", name: "Doctor of Medicine" },
    { code: "DM", name: "Doctorate of Medicine" },

    { code: "BSC-NUR", name: "Bachelor of Science (Hons) Nursing" },
    { code: "MSC-NUR", name: "M.Sc. Nursing (Medical-Surgical)" },
    { code: "PB-NUR", name: "Post Basic B.Sc. Nursing" },

    { code: "BPHARM", name: "Bachelor of Pharmacy" },
    { code: "DPHARM", name: "Diploma in Pharmacy" },
    { code: "MPHARM", name: "Master of Pharmacy" },

    { code: "PHD-ITCSE", name: "PhD in IT/CSE/CA/ECE/MAE" },
    { code: "MPHIL", name: "Master of Philosophy" },
    { code: "PHD-CW", name: "Ph.D. Course Work" },
    { code: "PHD-ARCH", name: "PhD Architecture and Planning" },
    { code: "PHD-CHE", name: "PhD Chemical Engineering" },
    { code: "PHD-CHEM", name: "PhD Chemistry" },
    { code: "PHD-DM", name: "PhD Disaster Management" },
    { code: "PHD-ENG", name: "PhD English" },
    { code: "PHD-LAW", name: "PhD Law and Legal Studies" },
    { code: "PHD-MGMT", name: "PhD Management Studies" },
    { code: "PHD-MC", name: "PhD Mass Communication" },
    { code: "PHD-MATH", name: "PhD Mathematics" },
    { code: "PHD-PCHEM", name: "PhD Pharmaceutical Chemistry" },
    { code: "PHD-PHY", name: "PhD Physics" },

    { code: "MPLAN", name: "Master of Planning" },

    { code: "PGD-DA", name: "Post Graduate Diploma in Data Analytics" },
    { code: "PGD-ESU", name: "Post Graduate Diploma in Entrepreneurship and Start-Up" },
    { code: "PGD-ER", name: "Post Graduate Diploma in Equity Research" },
    { code: "PGD-FLSA", name: "Post Graduate Diploma in Fire and Life Safety Audit" },
    { code: "PGD-HCM", name: "Post Graduate Diploma in Health Care Management" },

    {
        code: "ADCGC",
        name: "Advanced Diploma in Child Guidance and Counselling",
        semesters: [1, 2, 3, 4, 5, 6, 7, 8],
        subjects: [
            // Sem 1
            { sem: 1, code: 'BCA101T', name: 'Programming Fundamentals using C' },
            { sem: 1, code: 'BCA102T', name: 'Principles of Accounting' },
            { sem: 1, code: 'BCA103T', name: 'Communication Skills' },
            { sem: 1, code: 'BCA104T', name: 'Mathematics I' },
            { sem: 1, code: 'BCA105P', name: 'Programming Fundamentals Lab' },
            { sem: 1, code: 'BCA105P', name: 'Health & Wellness, Yoga Education and Sports & Fitness' },

            // Sem 2
            { sem: 2, code: 'BCA201T', name: 'Data Structures using C' },
            { sem: 2, code: 'BCA202T', name: 'Digital Electronics' },
            { sem: 2, code: 'BCA203T', name: 'Mathematics II' },
            { sem: 2, code: 'BCA204T', name: 'Environmental Studies' },
            { sem: 2, code: 'BCA205P', name: 'Data Structures Lab' },

            // Sem 3
            { sem: 3, code: 'BCA301T', name: 'Object Oriented Programming using Java' },
            { sem: 3, code: 'BCA302T', name: 'Operating Systems' },
            { sem: 3, code: 'BCA303T', name: 'Database Management Systems' },
            { sem: 3, code: 'BCA304T', name: 'Computer Networks' },
            { sem: 3, code: 'BCA305P', name: 'Java Programming Lab' },

            // Sem 4
            { sem: 4, code: 'BCA401T', name: 'Web Development Using Python and Django' },
            { sem: 4, code: 'BCA402T', name: 'Software Engineering' },
            { sem: 4, code: 'BCA403T', name: 'Computer Graphics' },
            { sem: 4, code: 'BCA404T', name: 'Introduction to Data Science' },
            { sem: 4, code: 'BCA405P', name: 'Web Development Lab' },

            // Sem 5
            { sem: 5, code: 'BCA501T', name: 'Information Security' },
            { sem: 5, code: 'BCA502T', name: 'Mobile Application Development' },
            { sem: 5, code: 'BCA503T', name: 'Cloud Computing' },
            { sem: 5, code: 'BCA504T', name: 'Personality Development Skills' },
            { sem: 5, code: 'BCA505P', name: 'Mobile App Lab' },

            // Sem 6
            { sem: 6, code: 'BCA601T', name: 'Network Security' },
            { sem: 6, code: 'BCA602T', name: 'Artificial Intelligence & Machine Learning' },
            { sem: 6, code: 'BCA603T', name: 'Project Work' },
            { sem: 6, code: 'BCA604T', name: 'Open Elective offered by other Department/School' },
            { sem: 6, code: 'BCA605P', name: 'AI/ML Lab' },
        ]
    },

    { code: "DIP-FR", name: "Diploma in French" },
    { code: "DIP-JP", name: "Diploma in Japanese" },

    { code: "BSC", name: "Bachelor of Science" },
    { code: "BSC-MSC", name: "Bachelor of Science / Master of Science" },
    { code: "MSC", name: "Master of Science" },
    { code: "PHD-ENV", name: "PhD Environmental Sciences" },

    { code: "BDS", name: "Bachelor of Dental Surgery" },
    { code: "MCH-PRS", name: "Magister Chirurgiae - Plastic and Reconstructive Surgery" },
    { code: "MS", name: "Master of Surgery" },

    { code: "BTECH", name: "Bachelor of Technology" },
    { code: "BTECH-MTECH", name: "Bachelor of Technology / Master of Technology" },
    { code: "MTECH", name: "Master of Technology" },
    { code: "PHD-BIOTECH", name: "PhD Biotechnology" },

    { code: "MVOC", name: "Master of Vocation" },

    { code: "MCH", name: "Master of Chirurgiae" },
]