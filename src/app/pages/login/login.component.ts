import { CommonModule } from '@angular/common';
import { Component, inject, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { AuthService } from '../../services/auth.service';
import { Router } from '@angular/router';


@Component({
  selector: 'app-login',
  standalone: true,
  imports: [ReactiveFormsModule, CommonModule],
  templateUrl: './login.component.html',
  styleUrl: './login.component.css'
})
export class LoginComponent implements OnInit {

  loginForm!: FormGroup
  authService = inject(AuthService);
  route =  inject(Router)

  constructor(private fb: FormBuilder) { }

  ngOnInit(): void {
    this.loginForm = this.fb.group({
      email:['', [Validators.required , Validators.email]],
      password:['' , Validators.required]

    })
  }

  submit() {

    console.log(this.loginForm.value);
    this.route.navigate(['/dashboard'])

    // this.authService.login(this.loginForm.value).subscribe((res:any)=>{
    //   if(res){
    //     this.route.navigate(['/dashborad'])

    //   }
    
    // })
  }
}
