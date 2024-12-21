export interface EmailStructure {
  receiver: string;
  heading: string;
  template: string;
}

export interface MultiEmailStructure {
  receiver: string[];
  heading: string;
  template: string;
}
