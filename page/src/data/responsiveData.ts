const ROW_COUNT = 60;

const firstNames = ["Ana", "Bruno", "Carla", "Daniel", "Elisa", "Fabio", "Gabriela", "Hugo"];
const lastNames = ["Silva", "Costa", "Santos", "Pereira", "Oliveira", "Almeida", "Rocha"];
const departments = ["Engineering", "Design", "Sales", "Marketing", "Finance"];
const roles = ["Analyst", "Specialist", "Lead", "Manager", "Director"];
const cities = ["Porto", "Lisbon", "Coimbra", "Braga", "Aveiro", "Faro"];
const countries = ["Portugal", "Spain", "Brazil", "France"];
const statuses = ["Active", "On leave", "Remote"];

const pick = (values: string[], index: number) => values[index % values.length];

const pad = (value: number) => String(value).padStart(2, "0");

export const responsiveHeaders: Record<string, string> = {
  id: "ID",
  name: "Full name",
  email: "Email address",
  department: "Department",
  role: "Role",
  city: "City",
  country: "Country",
  startDate: "Start date",
  salary: "Salary",
  status: "Status",
  phone: "Phone number",
};

export const responsiveRows = Array.from({ length: ROW_COUNT }, (_, index) => {
  const firstName = pick(firstNames, index);
  const lastName = pick(lastNames, index);

  return {
    id: index + 1,
    name: `${firstName} ${lastName}`,
    email: `${firstName}.${lastName}${index + 1}@example.com`.toLowerCase(),
    department: pick(departments, index),
    role: pick(roles, index),
    city: pick(cities, index),
    country: pick(countries, index),
    startDate: `20${pad(15 + (index % 10))}-${pad((index % 12) + 1)}-${pad((index % 28) + 1)}`,
    salary: 42000 + (index % 9) * 3500,
    status: pick(statuses, index),
    phone: `+351 9${pad(index % 100)} 000 ${pad((index * 7) % 100)}`,
  };
});

export const responsiveFilterHeaders = [
  { id: "name", type: "input" as const },
  { id: "department", type: "checkbox" as const },
  { id: "status", type: "radio" as const },
];

export const responsiveSortableHeaders = ["id", "name", "department", "salary"];

export const responsiveSearchableHeaders = ["name", "email", "department", "city"];
