// Standardizes different ways of writing the same skill.
// This improves candidate-project matching.

const skillNormalizationMap: Record<string, string> = {
  // Machine Learning / AI
  "machine learning": "Machine Learning",
  "machine-learning": "Machine Learning",
  "ml": "Machine Learning",

  "deep learning": "Deep Learning",
  "deep-learning": "Deep Learning",
  "dl": "Deep Learning",

  "artificial intelligence": "Artificial Intelligence",
  "artificial-intelligence": "Artificial Intelligence",
  "ai": "Artificial Intelligence",

  // Python
  "python": "Python",
  "python3": "Python",
  "python 3": "Python",
  "py": "Python",

  // Computer Vision
  "computer vision": "Computer Vision",
  "computer-vision": "Computer Vision",
  "cv": "Computer Vision",
  "vision": "Computer Vision",

  // ML / Data Libraries
  "tensorflow": "TensorFlow",
  "tensorflow.js": "TensorFlow",
  "tf": "TensorFlow",

  "pytorch": "PyTorch",
  "torch": "PyTorch",

  "keras": "Keras",

  "opencv": "OpenCV",
  "opencv-python": "OpenCV",
  "cv2": "OpenCV",

  "scikit-learn": "Scikit-learn",
  "scikit learn": "Scikit-learn",
  "sklearn": "Scikit-learn",

  "pandas": "Pandas",
  "numpy": "NumPy",
  "matplotlib": "Matplotlib",
  "plotly": "Plotly",

  // Web Development
  "javascript": "JavaScript",
  "java script": "JavaScript",
  "js": "JavaScript",

  "typescript": "TypeScript",
  "type script": "TypeScript",
  "ts": "TypeScript",

  "react": "React",
  "reactjs": "React",
  "react.js": "React",
  "react js": "React",

  "node": "Node.js",
  "nodejs": "Node.js",
  "node.js": "Node.js",
  "node js": "Node.js",

  "angular": "Angular",

  "vue": "Vue.js",
  "vuejs": "Vue.js",
  "vue.js": "Vue.js",

  "express": "Express.js",
  "expressjs": "Express.js",
  "express.js": "Express.js",

  "django": "Django",
  "flask": "Flask",
  "fastapi": "FastAPI",

  "spring": "Spring Boot",
  "spring boot": "Spring Boot",

  "asp.net": "ASP.NET",
  "asp net": "ASP.NET",

  ".net": ".NET",
  "dotnet": ".NET",

  // Programming Languages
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

  // Databases
  "sql": "SQL",
  "mysql": "MySQL",
  "postgresql": "PostgreSQL",
  "postgres": "PostgreSQL",

  "mongodb": "MongoDB",
  "mongo": "MongoDB",

  "nosql": "NoSQL",
  "redis": "Redis",
  "cassandra": "Cassandra",

  // Cloud / DevOps
  "aws": "AWS",
  "amazon web services": "AWS",

  "azure": "Azure",

  "gcp": "Google Cloud Platform",
  "google cloud": "Google Cloud Platform",
  "google cloud platform": "Google Cloud Platform",

  "docker": "Docker",

  "kubernetes": "Kubernetes",
  "k8s": "Kubernetes",

  "ci/cd": "CI/CD",
  "cicd": "CI/CD",
  "ci cd": "CI/CD",

  "jenkins": "Jenkins",

  "git": "Git",
  "github": "GitHub",
  "gitlab": "GitLab",

  // Data Science
  "data science": "Data Science",
  "data analysis": "Data Analysis",
  "data analytics": "Data Analysis",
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

  // IoT / Embedded
  "iot": "IoT",
  "embedded systems": "Embedded Systems",
  "arduino": "Arduino",
  "raspberry pi": "Raspberry Pi",
  "rpi": "Raspberry Pi",
  "microcontroller": "Microcontroller",
  "firmware": "Firmware",

  // Cybersecurity
  "cybersecurity": "Cybersecurity",
  "cyber security": "Cybersecurity",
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

  // APIs / Software Engineering
  "rest api": "REST API",
  "rest apis": "REST API",
  "restful api": "REST API",

  "graphql": "GraphQL",
  "microservices": "Microservices",

  "testing": "Testing",
  "unit testing": "Unit Testing",
  "integration testing": "Integration Testing",
  "selenium": "Selenium",
  "pytest": "Pytest",
  "junit": "JUnit",

  // Other
  "linux": "Linux",
  "unix": "Unix",
  "windows": "Windows",

  "agile": "Agile",
  "scrum": "Scrum",

  "matlab": "MATLAB",

  "yolo": "YOLO",
  "cnn": "CNN",
  "convolutional neural network": "CNN",
  "rnn": "RNN",
  "lstm": "LSTM",

  "gans": "GANs",
  "gan": "GANs",
  "generative adversarial networks": "GANs",

  "tableau": "Tableau",
  "power bi": "Power BI",
  "excel": "Excel",

  "research": "Research",
  "publication": "Publication",
};


// Converts a skill into a consistent lookup format.
function cleanSkill(skill: string): string {
  return skill
    .toLowerCase()
    .trim()
    .replace(/\s+/g, " ");
}


// Normalize a single skill.
export function normalizeSkill(skill: string): string {
  const cleaned = cleanSkill(skill);

  return (
    skillNormalizationMap[cleaned] ||
    skill
      .trim()
      .replace(/\s+/g, " ")
      .replace(/\b\w/g, char => char.toUpperCase())
  );
}


// Normalize a list of skills and remove duplicates.
export function normalizeSkills(skills: string[]): string[] {
  return [...new Set(
    skills
      .filter(Boolean)
      .map(normalizeSkill)
  )];
}


// Find skills that exist in both candidate and required skill lists.
export function findMatchingSkills(
  candidateSkills: string[],
  requiredSkills: string[]
): string[] {
  const normalizedCandidate = new Set(
    normalizeSkills(candidateSkills).map(skill => skill.toLowerCase())
  );

  return requiredSkills.filter(requiredSkill =>
    normalizedCandidate.has(normalizeSkill(requiredSkill).toLowerCase())
  );
}


// Calculate percentage of required skills matched.
export function calculateSkillMatchPercentage(
  candidateSkills: string[],
  requiredSkills: string[]
): number {
  if (requiredSkills.length === 0) {
    return 100;
  }

  const matched = findMatchingSkills(
    candidateSkills,
    requiredSkills
  ).length;

  return Math.round((matched / requiredSkills.length) * 100);
}