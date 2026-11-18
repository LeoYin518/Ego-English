export interface Course {
    id: string;
    name: string;
    value: string; // 课程表示 gk zk ...
    description: string;
    teacher: string;
    url: string; // 封面
    price: string; // 因为后端使用了 toFixed
}

export type CourseList = Course[];