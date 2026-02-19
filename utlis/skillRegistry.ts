import python from "../data/python.json";
import dsa from "../data/dsa.json";
import webdev from "../data/web-dev.json";

export const skills = [
  { name: "Python", key: "python", data: python },
  { name: "Data Structures & Algorithms", key: "dsa", data: dsa },
  { name: "Web Development", key: "webdev", data: webdev }
];

export function normalizeSkill(input: string) {
  return input.toLowerCase().trim();
}