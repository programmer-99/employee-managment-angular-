import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  http = inject(HttpClient)
  constructor() { }

  login(loginForm:any) {
    return this.http.post('https://projectapi.gerasim.in/api/EmployeeManagement/login',loginForm)
  }
}
