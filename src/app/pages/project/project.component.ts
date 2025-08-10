import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule, NgForm, ReactiveFormsModule } from '@angular/forms';
import { Project } from '../../models/project';
import * as bootstrap from 'bootstrap';
import { Assignments } from '../../models/assignment';


@Component({
  selector: 'app-project',
  standalone: true,
  imports: [CommonModule, FormsModule , ReactiveFormsModule],
  templateUrl: './project.component.html',
  styleUrl: './project.component.css'
})
export class ProjectComponent implements OnInit {
  ngOnInit(): void {
    this.loadProjects()
    this.initAssignModalAndSources()
  }
  projects: any[] = []
  isEdit = false;
  q = ''
  selectedId: number | null = null
  errorMessage = ''
  successMessage = ''
  pageModel: any = this.blank();

  startDateUI = this.toDateInput(this.pageModel.startDate);


  edit(e: Project) {
    this.isEdit = true;
    this.selectedId = e.projectId;
    this.pageModel = { ...e };
    this.startDateUI = this.toDateInput(this.pageModel.startDateUI)
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
  remove(e: Project) {
    this.projects = this.projects.filter(x=>x.projectId !== e.projectId);
    this.success('Project Deleted!!')
    this.saveProjects()
   

  }
  save(e: NgForm) {

    this.errorMessage = this.successMessage = '';

    this.pageModel.startDate = this.fromDateInput(this.startDateUI);
    console.log(this.pageModel);
    if (this.isEdit && this.selectedId !== null) {
      const projectIdx = this.projects.findIndex(x=>x.projectId === this.selectedId);
      if(projectIdx > -1) this.projects[projectIdx] = {...this.projects[projectIdx], ...this.pageModel};
      this.success('Project Updated!')

    } else {
      const newProjectIdx = (this.projects.at(-1).projectId ?? 0) + 1;
      this.projects.push({ ...this.pageModel, projectId: newProjectIdx });
      this.success('Project Created!')
    }

    this.saveProjects()
    this.reset(e)
  }
  reset(e: NgForm) {
    this.isEdit = false;
    this.selectedId = null;
    this.pageModel = this.blank();
    this.startDateUI = this.toDateInput(this.pageModel.startDateUI)

  }
  blank(): Project {
    return {
      projectId: 0,
      projectName: '',
      clientName: '',
      startDate: new Date().toISOString(),
      leadByEmpId: 0,
      contactPerson: '',
      contactNo: '',
      emailId: '',
      employeeName: ''
    };
  }
  success(msg: string) {
    this.successMessage = msg;
    setTimeout(() => this.successMessage = '', 2000);
  }
  toDateInput(iso: string) {
    if (!iso) return '';
    const d = new Date(iso);
    if (isNaN(d.getTime())) return '';
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    return `${d.getFullYear()}-${mm}-${dd}`;
  }
  openAssignModal(p: Project) {
    this.selectedProject = p;
    this.currentAssignments = this.loadAssignmentsByProject(p.projectId);
    // reset form defaults
    this.assignForm = { employeeId: null, roleName: null, dateUI: this.toDateInput(new Date().toISOString()) };
    this.assignModal.show();
  }
  closeAssignModal() {
    this.assignModal.hide();
    this.selectedProject = null;
  }
  addAssignment() {
  if (!this.selectedProject || !this.assignForm.employeeId || !this.assignForm.roleName || !this.assignForm.dateUI) return;

  const all = this.loadAllAssignments();
  const emp = this.employees.find(e => e.employeeId === this.assignForm.employeeId);
  const newId = (all.at(-1)?.id ?? 0) + 1;

  const row: Assignments = {
    id: newId,
    projectId: this.selectedProject.projectId,
    projectName: this.selectedProject.projectName,
    employeeId: this.assignForm.employeeId,
    employeeName: emp?.employeeName || 'Unknown',
    roleName: this.assignForm.roleName!,
    active: true,
    assignedDate: this.fromDateInput(this.assignForm.dateUI)
  };

  all.push(row);
  this.saveAllAssignments(all);
  this.currentAssignments = this.loadAssignmentsByProject(this.selectedProject.projectId);
}

removeAssignment(a: Assignments) {
  const all = this.loadAllAssignments().filter(x => x.id !== a.id);
  this.saveAllAssignments(all);
  if (this.selectedProject) {
    this.currentAssignments = this.loadAssignmentsByProject(this.selectedProject.projectId);
  }
}

toggleStatus(a: Assignments) {
  const all = this.loadAllAssignments();
  const idx = all.findIndex(x => x.id === a.id);
  if (idx > -1) {
    all[idx].active = !all[idx].active;
    this.saveAllAssignments(all);
    a.active = all[idx].active; // instant UI update
  }
}

  private loadAllAssignments(): Assignments[] {
    return JSON.parse(localStorage.getItem(this.LS_ASSIGN) || '[]');
  }
  private saveAllAssignments(list: Assignments[]) {
    localStorage.setItem(this.LS_ASSIGN, JSON.stringify(list));
  }
  private loadAssignmentsByProject(projectId: number) {
    return this.loadAllAssignments().filter(a => a.projectId === projectId);
  }
  assignForm: any ={}
  currentAssignments : any [] =[]
  private fromDateInput(ymd: string) {
    // store at midnight
    return ymd ? new Date(ymd + 'T00:00:00').toISOString() : new Date().toISOString();
  }
  private LS_ASSIGN = 'project_assignments';

  // for modal
  private assignModal!: bootstrap.Modal;
  selectedProject!: Project | null;
  initAssignModalAndSources() {
    // Bootstrap modal instance
    const el = document.getElementById('assignModal')!;
    this.assignModal = new bootstrap.Modal(el);
  }

  loadProjects() {
    const raw = localStorage.getItem(this.LS_KEY);
    if (raw) {
      this.projects = JSON.parse(raw)
    } else {
      this.projects = [...this.seedProjects];
      this.saveProjects()
    }
  }
  saveProjects() {
    localStorage.setItem(this.LS_KEY, JSON.stringify(this.projects))
  }
  private LS_KEY = 'projects';

  seedProjects: Project[] = [
    {
      projectId: 3553, projectName: 'project-mahadev', clientName: 'army',
      startDate: '2016-02-25T00:00:00', leadByEmpId: 9101, contactPerson: 'UD',
      contactNo: '0012456789', emailId: 'army86@gmail.com', employeeName: 'Sumit'
    }
  ];
  employees = [
    { employeeId: 1, employeeName: 'Ayesha Khan', emailId: 'ayesha@company.com', contactNo: '0300-1234567', deptId: 15448, role: 'HR Manager', gender: 'Female', createdDate: new Date().toISOString() },
    { employeeId: 2, employeeName: 'Ahmed Ali', emailId: 'ahmed@company.com', contactNo: '0301-7654321', deptId: 15450, role: 'Software Engineer', gender: 'Male', createdDate: new Date().toISOString() },
    { employeeId: 2, employeeName: 'Afreen', emailId: 'afreen@gmail.com', contactNo: '0301-7654321', deptId: 15450, role: 'Software Engineer', gender: 'Male', createdDate: new Date().toISOString() },

  ];
  roles = [
    { roleId: 1, roleName: 'HR Manager' },
    { roleId: 2, roleName: 'Software Engineer' },
    { roleId: 3, roleName: 'Project Manager' },
    { roleId: 4, roleName: 'QA Tester' },
    { roleId: 5, roleName: 'UI/UX Designer' }
  ];
}
