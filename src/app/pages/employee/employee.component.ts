import { CommonModule, NgFor, NgIf } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Employee } from '../../models/employee';

@Component({
  selector: 'app-employee',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, NgFor, NgIf],
  templateUrl: './employee.component.html',
  styleUrl: './employee.component.css'
})
export class EmployeeComponent implements OnInit {
  employee: any[] = []
  selectedId: number | null = null;

  isEdit = false;
  q = ''
  errorMessage = '';
  successMessage = '';
  employeeForm!: FormGroup

  constructor(private fb: FormBuilder) { }
  ngOnInit(): void {
    this.employeeForm = this.fb.group({
      employeeId: [0],
      employeeName: ['', Validators.required],
      emailId: ['', [Validators.required, Validators.email]],
      contactNo: [''],
      deptId: [''],
      role: [''],
      gender: [''],
      password: [''],
      createdDate: [new Date]

    })
    this.loadEmployees();

  }


  edit(e: Employee) {
    this.isEdit = true;
    this.selectedId = e.employeeId;
    this.employeeForm.patchValue({ ...e, password: '' });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
  remove(e: Employee) {
    this.employee = this.employee.filter(x => x.employeeId !== e.employeeId);
    this.saveEmployees();
    this.success('Employee deleted')
  }
  save() {
    console.log(this.employeeForm.value);
    this.errorMessage = this.successMessage = '';
    const employeeData = this.employeeForm.value as Employee;

    if (this.isEdit && this.selectedId != null) {
      const updateEmpIdx = this.employee.findIndex(x => x.employeeId == this.selectedId);
      if (updateEmpIdx > -1) this.employee[updateEmpIdx] = { ...this.employee[updateEmpIdx], ...employeeData }
      this.success('Employee Update (demo)');

    } else {
      const newEmpId = (this.employee.at(-1)?.employeeId ?? 0) + 1;
      this.employee.push({ ...employeeData, employeeId: newEmpId });
      this.success('Employee created (demo)');

    }
    this.saveEmployees();
    this.reset();

  }
  reset() {
    this.isEdit = false;
    this.selectedId = null;
    this.employeeForm.reset()
  }

  success(msg: string) {
    this.successMessage = msg;
    setTimeout(() => this.successMessage = '', 2000);
  }
  get t() { return this.employeeForm.controls as any; }






  loadEmployees() {
    const raw = localStorage.getItem(this.EMP_KEY);
    if (raw) {
      this.employee = JSON.parse(raw)

    } else {
      this.employee = [...this.seedEmployees];
      this.saveEmployees()
    }
  }
  saveEmployees() {
    localStorage.setItem(this.EMP_KEY, JSON.stringify(this.employee))
  }

  EMP_KEY = 'employees';
  seedEmployees = [
    { employeeId: 1, employeeName: 'Ayesha Khan', emailId: 'ayesha@company.com', contactNo: '0300-1234567', deptId: 15448, role: 'HR Manager', gender: 'Female', createdDate: new Date().toISOString() },
    { employeeId: 2, employeeName: 'Ahmed Ali', emailId: 'ahmed@company.com', contactNo: '0301-7654321', deptId: 15450, role: 'Software Engineer', gender: 'Male', createdDate: new Date().toISOString() },
  ];


  departments = [
    { departmentId: 15448, departmentName: 'Amol', departmentLogo: 'nagre logo' },
    { departmentId: 15449, departmentName: 'HR', departmentLogo: 'hr-logo' },
    { departmentId: 15450, departmentName: 'Development', departmentLogo: 'dev-logo' },
    { departmentId: 15451, departmentName: 'Finance', departmentLogo: 'finance-logo' }
  ];
  roles = [
    { roleId: 1, roleName: 'HR Manager' },
    { roleId: 2, roleName: 'Software Engineer' },
    { roleId: 3, roleName: 'Project Manager' },
    { roleId: 4, roleName: 'QA Tester' },
    { roleId: 5, roleName: 'UI/UX Designer' }
  ];
}
