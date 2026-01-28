// // src/utils/demoGame2Questions.ts

// export type Game2QuestionItem = {
//   id: number;
//   question: string;
//   timer: number; // minutes
//   yard: "10" | "20" | "30";
//   title: "HIGH PRESS" | "COUNTERATTACK" | "TIKI-TAKA" | "SET PIECE" | "PARK THE BUS"; // ✅ match by title
//   color: "red" | "blue";
//   is_opened: boolean;
//   options: { id: number; text: string; is_correct: boolean }[];
// };

// export type Game2QuestionsByTeam = {
//   red: Game2QuestionItem[];
//   blue: Game2QuestionItem[];
// };

// export const demoGame2Questions: Game2QuestionsByTeam = {
//   red: [
//     {
//       id: 4,
//       question: "How often should I test my Pressure level",
//       timer: 0.59,
//       yard: "20",
//       title: "COUNTERATTACK",
//       color: "red",
//       is_opened: true,
//       options: [
//         { id: 8, text: "Daily", is_correct: false },
//         { id: 9, text: "Yearly", is_correct: false },
//         { id: 10, text: "Weekly", is_correct: false },
//         { id: 11, text: "Monthly", is_correct: true },
//       ],
//     },
//     {
//       id: 5,
//       question: "What does HbA1c measure?",
//       timer: 0.59,
//       yard: "30",
//       title: "TIKI-TAKA",
//       color: "red",
//       is_opened: false,
//       options: [
//         { id: 12, text: "Average blood sugar over 3 months", is_correct: true },
//         { id: 13, text: "Daily sugar level", is_correct: false },
//         { id: 14, text: "Blood pressure", is_correct: false },
//       ],
//     },
//     {
//       id: 8,
//       question: "Which drink is best for hydration most of the time?",
//       timer: 0.59,
//       yard: "10",
//       title: "HIGH PRESS",
//       color: "red",
//       is_opened: false,
//       options: [
//         { id: 40, text: "Water", is_correct: true },
//         { id: 41, text: "Energy drinks", is_correct: false },
//         { id: 42, text: "Sugary soda", is_correct: false },
//         { id: 43, text: "Very sweet juice", is_correct: false },
//       ],
//     },
//     {
//       id: 9,
//       question: "What’s a healthy snack option?",
//       timer: 0.59,
//       yard: "20",
//       title: "SET PIECE",
//       color: "red",
//       is_opened: false,
//       options: [
//         { id: 44, text: "A handful of nuts", is_correct: true },
//         { id: 45, text: "Candy bar", is_correct: false },
//         { id: 46, text: "Big slice of cake", is_correct: false },
//         { id: 47, text: "Sugary cookies", is_correct: false },
//       ],
//     },
//     {
//       id: 10,
//       question: "Which habit supports healthier blood sugar levels?",
//       timer: 0.59,
//       yard: "30",
//       title: "PARK THE BUS",
//       color: "red",
//       is_opened: false,
//       options: [
//         { id: 48, text: "Regular movement (walks, light exercise)", is_correct: true },
//         { id: 49, text: "Skipping meals often", is_correct: false },
//         { id: 50, text: "Only eating once per day always", is_correct: false },
//         { id: 51, text: "Drinking sugary drinks frequently", is_correct: false },
//       ],
//     },
//   ],

//   blue: [
//     {
//       id: 6,
//       question: "How often should I test my Pressure level",
//       timer: 0.59,
//       yard: "20",
//       title: "COUNTERATTACK",
//       color: "blue",
//       is_opened: true,
//       options: [
//         { id: 15, text: "Daily", is_correct: false },
//         { id: 16, text: "Yearly", is_correct: false },
//         { id: 17, text: "Weekly", is_correct: true },
//         { id: 18, text: "Monthly", is_correct: false },
//       ],
//     },
//     {
//       id: 7,
//       question: "What does HbA1c measure?",
//       timer: 0.59,
//       yard: "30",
//       title: "TIKI-TAKA",
//       color: "blue",
//       is_opened: false,
//       options: [
//         { id: 19, text: "Average blood sugar over 3 months", is_correct: true },
//         { id: 20, text: "Daily sugar level", is_correct: false },
//         { id: 21, text: "Blood pressure", is_correct: false },
//       ],
//     },
//     {
//       id: 11,
//       question: "What’s a good first step to improve sleep quality?",
//       timer: 0.59,
//       yard: "10",
//       title: "HIGH PRESS",
//       color: "blue",
//       is_opened: false,
//       options: [
//         { id: 52, text: "Keep a consistent sleep schedule", is_correct: true },
//         { id: 53, text: "Drink coffee late at night", is_correct: false },
//         { id: 54, text: "Scroll phone in bed for hours", is_correct: false },
//         { id: 55, text: "Sleep at random times daily", is_correct: false },
//       ],
//     },
//     {
//       id: 12,
//       question: "Which meal choice is generally more balanced?",
//       timer: 0.59,
//       yard: "20",
//       title: "SET PIECE",
//       color: "blue",
//       is_opened: false,
//       options: [
//         { id: 56, text: "Grilled chicken + salad + whole grains", is_correct: true },
//         { id: 57, text: "Only fries", is_correct: false },
//         { id: 58, text: "Sugary cereal + soda", is_correct: false },
//         { id: 59, text: "Candy + energy drink", is_correct: false },
//       ],
//     },
//     {
//       id: 13,
//       question: "Which habit helps with healthy weight management?",
//       timer: 0.59,
//       yard: "30",
//       title: "PARK THE BUS",
//       color: "blue",
//       is_opened: false,
//       options: [
//         { id: 60, text: "Balanced meals + regular movement", is_correct: true },
//         { id: 61, text: "Skip breakfast always", is_correct: false },
//         { id: 62, text: "No water during the day", is_correct: false },
//         { id: 63, text: "Only eat sweets at night", is_correct: false },
//       ],
//     },
//   ],
// };
