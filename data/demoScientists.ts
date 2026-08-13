import { Scientist } from "@/types/index";

export const demoScientists: Scientist[] = [
  {
    id: "scientist-1",
    name: "Dr. Rajesh Kumar",
    email: "rajesh.kumar@research.org",
    department: "Computer Vision Lab",
    phone: "+91-9876543210",
  },
  {
    id: "scientist-2",
    name: "Dr. Priya Sharma",
    email: "priya.sharma@research.org",
    department: "AI & Machine Learning Division",
    phone: "+91-9876543211",
  },
  {
    id: "scientist-3",
    name: "Dr. Aman Patel",
    email: "aman.patel@research.org",
    department: "Data Science Lab",
    phone: "+91-9876543212",
  },
  {
    id: "scientist-4",
    name: "Dr. Deepika Singh",
    email: "deepika.singh@research.org",
    department: "Cybersecurity Research",
    phone: "+91-9876543213",
  },
  {
    id: "scientist-5",
    name: "Dr. Vikram Desai",
    email: "vikram.desai@research.org",
    department: "IoT & Embedded Systems",
    phone: "+91-9876543214",
  },
];

export const defaultScientist = demoScientists[0];
