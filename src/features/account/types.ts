export type Account = {
  id: string;
  name: string;
  email: string;
  password: string;
  photo: string | null;
  studentId: string;
  university: string;
};

export type AccountDirectory = {
  accounts: Account[];
  activeId: string | null;
};

export type AccountProfile = {
  name: string;
  email: string;
  studentId: string;
  university: string;
  photo: string | null;
};
