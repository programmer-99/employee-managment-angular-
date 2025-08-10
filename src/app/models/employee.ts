export interface Employee {
    employeeId: number;
    employeeName: string;
    emailId: string;
    contactNo: string;
    deptId: number;
    role: string;
    gender: 'Male' | 'Female' | 'Other';
    createdDate: string;
}