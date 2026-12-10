
import { Component, ChangeDetectorRef } from '@angular/core';
import { RouterLink, Router } from '@angular/router';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-upload',
  imports: [RouterLink],
  templateUrl: './upload.html',
  styleUrl: './upload.css',
})
export class Upload {

  previewUrl: string | null = null;
  selectedFile: File | null = null;

  isUploading = false;
  message = '';

  private apiUrl = 'http://localhost:5000/api/upload/image';

  constructor(
    private http: HttpClient,
    private authService: AuthService,
    private cdr: ChangeDetectorRef,
    private router: Router
  ) {}

  onFileSelected(event: Event): void {

    const input = event.target as HTMLInputElement;

    if (input.files && input.files.length > 0) {

      const file = input.files[0];

      if (!file.type.startsWith('image/')) {
        alert('Please select a valid image!');
        return;
      }

      this.selectedFile = file;
      this.previewUrl = URL.createObjectURL(file);
      this.message = '';

      this.cdr.detectChanges();
    }
  }

  uploadImage(): void {

    if (!this.selectedFile) {
      this.message = 'Please select an image first!';
      return;
    }

    const token = this.authService.getToken();

    if (!token) {
      this.message = 'Please login first!';
      return;
    }

    const formData = new FormData();
    formData.append('image', this.selectedFile);

    const headers = new HttpHeaders({
      Authorization: `Bearer ${token}`
    });

    this.isUploading = true;
    this.message = '';

    this.cdr.detectChanges();

    this.http.post(this.apiUrl, formData, { headers }).subscribe({

      next: (response: any) => {

        this.isUploading = false;
        this.message = response.message || 'Image uploaded successfully!';

        // Save uploaded image URL
        const imageUrl = 'http://localhost:5000' + response.image.path;

        localStorage.setItem('uploadedImageUrl', imageUrl);

        this.cdr.detectChanges();

        // Open Editor page after successful upload
        this.router.navigate(['/editor']);
      },

      error: (error) => {

        this.isUploading = false;
        this.message = error.error?.message || 'Image upload failed!';

        this.cdr.detectChanges();
      }

    });
  }
}
