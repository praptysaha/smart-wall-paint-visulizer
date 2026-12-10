
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { AuthService } from '../../services/auth.service';
import { Component, OnInit, ElementRef, ViewChild } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-editor',
  imports: [RouterLink],
  templateUrl: './editor.html',
  styleUrl: './editor.css',
})
export class Editor implements OnInit {

  constructor(
    private http: HttpClient,
    private authService: AuthService
  ) {}

  @ViewChild('paintCanvas')
  paintCanvas!: ElementRef<HTMLCanvasElement>;

  imageUrl: string | null = null;

  selectedColor = '#F5F5DC';
  appliedColor = '';

  opacity = 0.4;

  colors = [
    '#F5F5DC',
    '#D8C3A5',
    '#A8DADC',
    '#B7C9A8',
    '#E6B8A2',
    '#CDB4DB',
    '#FFFFFF',
    '#808080'
  ];

  polygonPoints: { x: number; y: number }[] = [];

  isDrawing = false;
  hasSelection = false;

  ngOnInit(): void {
    this.imageUrl = localStorage.getItem('uploadedImageUrl');
  }

  onImageLoad(): void {
    const canvas = this.paintCanvas.nativeElement;
    const image = new Image();

    image.src = this.imageUrl!;

    image.onload = () => {
      canvas.width = image.naturalWidth;
      canvas.height = image.naturalHeight;
      this.redrawCanvas();
    };
  }

  startSelection(): void {
    this.polygonPoints = [];
    this.appliedColor = '';
    this.hasSelection = false;
    this.isDrawing = true;

    this.redrawCanvas();
  }

  onCanvasClick(event: MouseEvent): void {
    if (!this.isDrawing) {
      return;
    }

    const canvas = this.paintCanvas.nativeElement;
    const rect = canvas.getBoundingClientRect();

    const x = (event.clientX - rect.left) * (canvas.width / rect.width);
    const y = (event.clientY - rect.top) * (canvas.height / rect.height);

    this.polygonPoints.push({ x, y });

    this.redrawCanvas();
  }

  finishSelection(): void {
    if (this.polygonPoints.length < 3) {
      alert('Please select at least 3 points around the wall!');
      return;
    }

    this.isDrawing = false;
    this.hasSelection = true;

    this.redrawCanvas();
  }

  selectColor(color: string): void {
    this.selectedColor = color;
  }

  applyColor(): void {
    if (!this.hasSelection) {
      alert('Please select a wall area first!');
      return;
    }

    this.appliedColor = this.selectedColor;
    this.redrawCanvas();
  }

  onOpacityChange(event: Event): void {
    const input = event.target as HTMLInputElement;

    this.opacity = Number(input.value) / 100;

    this.redrawCanvas();
  }
  

  downloadImage(): void {
    if (!this.imageUrl) {
      alert('No room image found!');
      return;
    }

    const originalImage = new Image();

    // Important: Set CORS before image src
    originalImage.crossOrigin = 'anonymous';
    originalImage.src = this.imageUrl;

    originalImage.onload = () => {
      const canvas = document.createElement('canvas');

      canvas.width = originalImage.naturalWidth;
      canvas.height = originalImage.naturalHeight;

      const ctx = canvas.getContext('2d');

      if (!ctx) {
        alert('Unable to create edited image!');
        return;
      }

      ctx.drawImage(originalImage, 0, 0);

      if (this.hasSelection && this.appliedColor) {
        ctx.beginPath();

      ctx.moveTo(
        this.polygonPoints[0].x,
        this.polygonPoints[0].y
      );

      for (let i = 1; i < this.polygonPoints.length; i++) {
        ctx.lineTo(
          this.polygonPoints[i].x,
          this.polygonPoints[i].y
        );
      }

      ctx.closePath();
      ctx.globalAlpha = this.opacity;
      ctx.fillStyle = this.appliedColor;
      ctx.fill();
      ctx.globalAlpha = 1;
    }

    try {
      const link = document.createElement('a');
      link.download = 'my-painted-room.jpg';
      link.href = canvas.toDataURL('image/jpeg', 0.95);
      document.body.appendChild(link);
      link.click();
      link.remove();

      alert('Image downloaded successfully!');
    } catch (error) {
      console.error('Download error:', error);
      alert('Download failed. Please check browser console.');
    }
  };

  originalImage.onerror = () => {
    alert('Unable to load room image. Please check backend.');
  };
}


saveDesign(): void {
  if (!this.imageUrl) {
    alert('No room image found!');
    return;
  }

  if (!this.hasSelection || !this.appliedColor) {
    alert('Please select a wall and apply a colour first!');
    return;
  }

  const token = this.authService.getToken();

  if (!token) {
    alert('Please login again!');
    return;
  }

  const originalImage = new Image();
  originalImage.crossOrigin = 'anonymous';
  originalImage.src = this.imageUrl;

  originalImage.onload = () => {
    const canvas = document.createElement('canvas');

    canvas.width = originalImage.naturalWidth;
    canvas.height = originalImage.naturalHeight;

    const ctx = canvas.getContext('2d');

    if (!ctx) {
      alert('Unable to create edited image!');
      return;
    }

    ctx.drawImage(originalImage, 0, 0);

    ctx.beginPath();
    ctx.moveTo(this.polygonPoints[0].x, this.polygonPoints[0].y);

    for (let i = 1; i < this.polygonPoints.length; i++) {
      ctx.lineTo(
        this.polygonPoints[i].x,
        this.polygonPoints[i].y
      );
    }

    ctx.closePath();
    ctx.globalAlpha = this.opacity;
    ctx.fillStyle = this.appliedColor;
    ctx.fill();
    ctx.globalAlpha = 1;

    canvas.toBlob((blob) => {
      if (!blob) {
        alert('Unable to create edited image file!');
        return;
      }

      const formData = new FormData();

      formData.append('editedImage', blob, 'edited-room.jpg');
      formData.append('projectName', 'My Room Design');
      formData.append('originalImage', this.imageUrl!);
      formData.append('selectedColor', this.appliedColor);
      formData.append('opacity', this.opacity.toString());

      const headers = new HttpHeaders({
        Authorization: `Bearer ${token}`
      });

      this.http.post(
        'http://localhost:5000/api/projects/save',
        formData,
        { headers }
      ).subscribe({
        next: (response: any) => {
          alert('Design saved successfully!');
          console.log('Saved Project:', response);
        },
        error: (error) => {
          console.error('Save Design Error:', error);
          alert(
            error.error?.message || 'Failed to save design!'
          );
        }
      });

    }, 'image/jpeg', 0.95);
  };

  originalImage.onerror = () => {
    alert('Unable to load original room image!');
  };
}


  clearSelection(): void {
    this.polygonPoints = [];
    this.appliedColor = '';
    this.isDrawing = false;
    this.hasSelection = false;

    this.redrawCanvas();
  }

  redrawCanvas(): void {
    if (!this.paintCanvas) {
      return;
    }

    const canvas = this.paintCanvas.nativeElement;
    const ctx = canvas.getContext('2d');

    if (!ctx) {
      return;
    }

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    if (this.polygonPoints.length === 0) {
      return;
    }

    ctx.beginPath();

    ctx.moveTo(
      this.polygonPoints[0].x,
      this.polygonPoints[0].y
    );

    for (let i = 1; i < this.polygonPoints.length; i++) {
      ctx.lineTo(
        this.polygonPoints[i].x,
        this.polygonPoints[i].y
      );
    }

    if (this.hasSelection) {
      ctx.closePath();

      if (this.appliedColor) {
        ctx.globalAlpha = this.opacity;
        ctx.fillStyle = this.appliedColor;
        ctx.fill();
        ctx.globalAlpha = 1;
      }
    }

    ctx.strokeStyle = '#e76f51';
    ctx.lineWidth = Math.max(3, canvas.width / 500);
    ctx.setLineDash([10, 5]);
    ctx.stroke();
    ctx.setLineDash([]);
  }

}
