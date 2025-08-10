import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
type Activity = { name: string; type: 'Employee'|'Project'|'Assignment'; date: string };

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.css'
})
export class DashboardComponent {
  totals = { employees: 0, projects: 0, assignments: 0, activeAssignments: 0 };
  hasBars = false;

  recent: Activity[] = [];

  // donut data
  donut: Array<{ label: string; count: number; pct: number; offset: number; color: string }> = [];

  // bars data
  bars: Array<{ label: string; count: number; percent: number }> = [];

  ngOnInit() {
    const employees = this.readLS<any[]>('employees', []);
    const projects = this.readLS<any[]>('projects', []);
    const assigns  = this.readLS<any[]>('project_assignments', []);
  
    console.log('📦 Raw Employees:', employees);
    console.log('📦 Raw Projects:', projects);
    console.log('📦 Raw Assignments:', assigns);
  
    this.totals.employees = employees.length;
    this.totals.projects = projects.length;
    this.totals.assignments = assigns.length;
    this.totals.activeAssignments = assigns.filter(a => a.active).length;
  
    this.recent = this.buildRecent(employees, projects, assigns);
  
    this.donut = this.buildDonut(employees);
  
    // build bars + log them
    this.bars = this.buildBars(projects);
    console.log('📊 Computed Bars:', this.bars);
  
    this.hasBars = this.bars?.some(b => b.count > 0) ?? false;
  }
  
  // ---------- helpers ----------
  private readLS<T>(key: string, fallback: T): T {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) as T : fallback;
    } catch {
      return fallback;
    }
  }

  private buildRecent(employees: any[], projects: any[], assigns: any[]): Activity[] {
    const pe: Activity[] = employees.slice(-5).map(e => ({ name: e.employeeName ?? 'Employee', type: 'Employee', date: e.createdDate ?? new Date().toISOString() }));
    const pp: Activity[] = projects.slice(-5).map(p => ({ name: p.projectName ?? 'Project', type: 'Project', date: p.startDate ?? new Date().toISOString() }));
    const pa: Activity[] = assigns.slice(-5).map(a => ({ name: a.employeeName ?? 'Assignment', type: 'Assignment', date: a.assignedDate ?? new Date().toISOString() }));

    return [...pe, ...pp, ...pa]
      .sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      .slice(0, 6);
  }

  private buildDonut(employees: any[]) {
    // group by department name if available; otherwise by deptId
    const depts = this.readLS<any[]>('departments', []);
    const byIdToName = new Map<number,string>(depts.map(d => [d.departmentId, d.departmentName]));
    const counts = new Map<string, number>();

    for (const e of employees) {
      const label = byIdToName.get(Number(e.deptId)) || (e.deptId?.toString() ?? 'Unknown');
      counts.set(label, (counts.get(label) || 0) + 1);
    }
    if (counts.size === 0) counts.set('No Dept', 1);

    const total = Array.from(counts.values()).reduce((s,c) => s + c, 0);
    const palette = ['#0d6efd', '#20c997', '#6f42c1', '#fd7e14', '#dc3545', '#198754'];
    let acc = 25; // start offset (pretty gap)
    const segs: any[] = [];
    let i = 0;

    for (const [label, count] of counts.entries()) {
      const pct = Math.round((count / total) * 1000) / 10; // 0.1 precision
      segs.push({ label, count, pct, offset: acc, color: palette[i % palette.length] });
      acc -= pct;
      i++;
    }
    return segs;
  }

  private buildBars(projects: any[]) {
    // last 6 months (oldest -> newest)
    const now = new Date();
    const months = Array.from({ length: 6 }, (_, i) => {
      const d = new Date(now.getFullYear(), now.getMonth() - (5 - i), 1);
      return { y: d.getFullYear(), m: d.getMonth(), label: this.monthShort(d.getMonth()) };
    });
  
    // count projects per month by comparing year & month (no string keys)
    const counts = months.map(({ y, m }) =>
      projects.reduce((acc, p) => {
        const d = new Date(p.startDate || p.createdDate || p.date || '');
        if (!isNaN(d.getTime()) && d.getFullYear() === y && d.getMonth() === m) return acc + 1;
        return acc;
      }, 0)
    );
  
    const max = Math.max(1, ...counts);
    return months.map((slot, i) => {
      const count = counts[i];
      const raw = Math.round((count / max) * 100);
      // show a tiny bar when count > 0 so it’s visible
      const percent = count > 0 ? Math.max(6, raw) : 0;
      return { label: slot.label, count, percent };
    });
  }
  

  private monthShort(m: number) {
    return ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][m] ?? '';
  }

}
