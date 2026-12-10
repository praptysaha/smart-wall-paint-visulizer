
import { RouterLink } from '@angular/router';
import { Component, OnInit, ChangeDetectorRef } from '@angular/core'; 
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { AuthService } from '../../services/auth.service';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-saved-designs',
  imports: [CommonModule, RouterLink],
  templateUrl: './saved-designs.html',
  styleUrl: './saved-designs.css',
})
export class SavedDesigns implements OnInit {

  projects: any[] = [];
  loading = true;
  errorMessage = '';

  constructor(
    private http: HttpClient,
    private authService: AuthService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadProjects();
  }

  loadProjects(): void {
    this.loading = true;
    this.errorMessage = '';

    const token = this.authService.getToken();

    if (!token) {
      this.errorMessage = 'Please login to view saved designs.';
      this.loading = false;
      return;
    }

    const headers = new HttpHeaders({
      Authorization: `Bearer ${token}`,
      'Cache-Control': 'no-cache'
    });

    this.http.get<any>(
      'http://localhost:5000/api/projects/my-projects',
      {
        headers,
        params: { t: Date.now() }
      }
    ).subscribe({
      
      next: (response) => {

        console.log('SAVED PROJECTS RESPONSE:', response);
        this.projects = response.projects || [];
        this.loading = false;
        console.log('Loading:', this.loading);
        console.log('Projects:', this.projects.length);
        this.cdr.detectChanges();
      },


      error: (error) => {

        console.error('Load Projects Error:', error);

        this.errorMessage =
          error.error?.message || 'Failed to load saved designs.';

        this.loading = false;

      }
    });
  }
  // Delete Saved Project
  deleteProject(projectId: string): void {

    const confirmed = confirm(
      'Are you sure you want to delete this design?'
    );

    if (!confirmed) {
      return;
    }

    const token = this.authService.getToken();

    if (!token) {
      this.errorMessage = 'Please login to delete designs.';
      return;
    }

    const headers = new HttpHeaders({
      Authorization: `Bearer ${token}`
    });

    this.http.delete<any>(
      `http://localhost:5000/api/projects/${projectId}`,
      { headers }
    ).subscribe({

      next: (response) => {

        this.projects = this.projects.filter(
          project => project._id !== projectId
        );

        console.log(response.message);

      },

      error: (error) => {

        console.error('Delete Project Error:', error);

        this.errorMessage =
          error.error?.message || 'Failed to delete design.';

      }

    });
  }

  // Download Saved Design
  downloadDesign(imageUrl: string, projectName: string): void {

    this.http.get(imageUrl, {
      responseType: 'blob'
    }).subscribe({

      next: (imageBlob) => {

        const imageURL = window.URL.createObjectURL(imageBlob);

        const link = document.createElement('a');

        link.href = imageURL;
        link.download = `${projectName || 'My-Room-Design'}.jpg`;

        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);

        window.URL.revokeObjectURL(imageURL);

      },

      error: (error) => {

        console.error('Download Error:', error);
        this.errorMessage = 'Failed to download design.';

      }

    });

  }

}
