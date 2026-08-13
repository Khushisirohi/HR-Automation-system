// Skill normalization dictionary - maps various skill variations to standard names
const skillNormalizationMap: Record<string, string> = {
  // Machine Learning
  "machine learning": "Machine Learning",
  "ml": "Machine Learning",
  "deep learning": "Deep Learning",
  "dl": "Deep Learning",
  
  // AI
  "artificial intelligence": "Artificial Intelligence",
  "ai": "Artificial Intelligence",
  
  // Python
  "python": "Python",
  "python3": "Python",
  "py": "Python",
  
  // Computer Vision
  "computer vision": "Computer Vision",
  "cv": "Computer Vision",
  "vision": "Computer Vision",
  
  // Libraries and Frameworks
  "tensorflow": "TensorFlow",
  "tf": "TensorFlow",
  "pytorch": "PyTorch",
  "torch": "PyTorch",
  "keras": "Keras",
  "opencv": "OpenCV",
  "cv2": "OpenCV",
  "scikit-learn": "Scikit-learn",
  "sklearn": "Scikit-learn",
  "pandas": "Pandas",
  "numpy": "NumPy",
  "matplotlib": "Matplotlib",
  "plotly": "Plotly",
  
  // Web Development
  "javascript": "JavaScript",
  "js": "JavaScript",
  "react": "React",
  "reactjs": "React",
  "nodejs": "Node.js",
  "node.js": "Node.js",
  "node": "Node.js",
  "angular": "Angular",
  "vue": "Vue.js",
  "vuejs": "Vue.js",
  "express": "Express.js",
  "expressjs": "Express.js",
  "django": "Django",
  "flask": "Flask",
  "fastapi": "FastAPI",
  "spring boot": "Spring Boot",
  "spring": "Spring Boot",
  "asp.net": "ASP.NET",
  ".net": ".NET",
  
  // Languages
  "java": "Java",
  "c++": "C++",
  "cpp": "C++",
  "c#": "C#",
  "csharp": "C#",
  "go": "Go",
  "golang": "Go",
  "rust": "Rust",
  "ruby": "Ruby",
  "php": "PHP",
  "swift": "Swift",
  "kotlin": "Kotlin",
  "typescript": "TypeScript",
  "ts": "TypeScript",
  
  // Databases
  "sql": "SQL",
  "mysql": "MySQL",
  "postgresql": "PostgreSQL",
  "postgres": "PostgreSQL",
  "mongodb": "MongoDB",
  "nosql": "NoSQL",
  "redis": "Redis",
  "cassandra": "Cassandra",
  
  // Cloud & DevOps
  "aws": "AWS",
  "amazon web services": "AWS",
  "azure": "Azure",
  "gcp": "Google Cloud Platform",
  "google cloud": "Google Cloud Platform",
  "docker": "Docker",
  "kubernetes": "Kubernetes",
  "k8s": "Kubernetes",
  "ci/cd": "CI/CD",
  "jenkins": "Jenkins",
  "git": "Git",
  "github": "GitHub",
  "gitlab": "GitLab",
  
  // Data Science
  "data science": "Data Science",
  "data analysis": "Data Analysis",
  "data mining": "Data Mining",
  "analytics": "Analytics",
  "big data": "Big Data",
  "spark": "Apache Spark",
  "apache spark": "Apache Spark",
  "hadoop": "Hadoop",
  "hive": "Hive",
  
  // NLP
  "natural language processing": "Natural Language Processing",
  "nlp": "Natural Language Processing",
  "bert": "BERT",
  "transformers": "Transformers",
  "gpt": "GPT",
  "language models": "Language Models",
  "text mining": "Text Mining",
  
  // IoT & Embedded
  "iot": "IoT",
  "embedded systems": "Embedded Systems",
  "arduino": "Arduino",
  "raspberry pi": "Raspberry Pi",
  "rpi": "Raspberry Pi",
  "microcontroller": "Microcontroller",
  "firmware": "Firmware",
  
  // Cybersecurity
  "cybersecurity": "Cybersecurity",
  "security": "Cybersecurity",
  "network security": "Network Security",
  "penetration testing": "Penetration Testing",
  "ethical hacking": "Ethical Hacking",
  "cryptography": "Cryptography",
  
  // Robotics
  "robotics": "Robotics",
  "ros": "ROS",
  "autonomous": "Autonomous Systems",
  "autonomous systems": "Autonomous Systems",
  
  // Other
  "linux": "Linux",
  "unix": "Unix",
  "windows": "Windows",
  "agile": "Agile",
  "scrum": "Scrum",
  "rest api": "REST API",
  "graphql": "GraphQL",
  "microservices": "Microservices",
  "testing": "Testing",
  "unit testing": "Unit Testing",
  "integration testing": "Integration Testing",
  "selenium": "Selenium",
  "pytest": "Pytest",
  "junit": "JUnit",
  "matlab": "MATLAB",
  "yolo": "YOLO",
  "cnn": "CNN",
  "convolutional neural network": "CNN",
  "rnn": "RNN",
  "lstm": "LSTM",
  "gans": "GANs",
  "generative adversarial networks": "GANs",
  "tableau": "Tableau",
  "power bi": "Power BI",
  "excel": "Excel",
  "research": "Research",
  "publication": "Publication",
};

export function normalizeSkill(skill: string): string {
  const normalized = skill.toLowerCase().trim();
  return skillNormalizationMap[normalized] || skill.charAt(0).toUpperCase() + skill.slice(1);
}

export function normalizeSkills(skills: string[]): string[] {
  return skills.map(normalizeSkill);
}

export function findMatchingSkills(candidateSkills: string[], requiredSkills: string[]): string[] {
  const normalizedCandidate = normalizeSkills(candidateSkills).map(s => s.toLowerCase());
  const normalizedRequired = normalizeSkills(requiredSkills).map(s => s.toLowerCase());
  
  return normalizedRequired.filter(skill => normalizedCandidate.includes(skill))
    .map(skill => requiredSkills[normalizeSkills(requiredSkills).map(s => s.toLowerCase()).indexOf(skill)]);
}

export function calculateSkillMatchPercentage(candidateSkills: string[], requiredSkills: string[]): number {
  if (requiredSkills.length === 0) return 100;
  const matched = findMatchingSkills(candidateSkills, requiredSkills).length;
  return (matched / requiredSkills.length) * 100;
}
