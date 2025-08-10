import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ProjectEmployeeAssignComponent } from './project-employee-assign.component';

describe('ProjectEmployeeAssignComponent', () => {
  let component: ProjectEmployeeAssignComponent;
  let fixture: ComponentFixture<ProjectEmployeeAssignComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProjectEmployeeAssignComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ProjectEmployeeAssignComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
