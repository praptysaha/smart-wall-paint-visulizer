
import { Component } from '@angular/core';
import { RouterLink, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-login',
  imports: [RouterLink, FormsModule],
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export class Login {

  email = '';
  password = '';

  message = '';
  isLoading = false;

  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  onLogin(): void {

    this.message = '';

    if (!this.email || !this.password) {
      this.message = 'Please enter email and password.';
      return;
    }

    this.isLoading = true;

    this.authService.login({
      email: this.email,
      password: this.password
    }).subscribe({
      next: (response: any) => {

        this.isLoading = false;

        if (response.token) {
          this.authService.saveToken(response.token);

          alert('Login successful!');
          this.router.navigate(['/dashboard']);
        } else {
          this.message = 'Login successful, but token was not received.';
        }
      },

      error: (error) => {
        this.isLoading = false;
        this.message = error.error?.message || 'Invalid email or password.';
      }
    });
  }
}
