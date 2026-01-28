export type ApiSuccess<T> = {
    success: true;
    data: T;
    message?: string;
  };
  
  export type ApiFail = {
    success: false;
    message?: string;
    errors?: Record<string, string[]>;
  };
  
  export type ApiResponse<T> = ApiSuccess<T> | ApiFail;
  
  export type TeamColor = "red" | "blue";
  
  export type QuestionOption = {
    id: number;
    text: string;
    is_correct: boolean;
  };
  
  export type QuestionItem = {
    id: number;
    question: string;
    timer: number;     // minutes (0.59 etc)
    yard?: string;     // present in your backend response
    title: string;
    color?: TeamColor; // present in your backend response
    is_opened: boolean;
    options: QuestionOption[];
  };
  