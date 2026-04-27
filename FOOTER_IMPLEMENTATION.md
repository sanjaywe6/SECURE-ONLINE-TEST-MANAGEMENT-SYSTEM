# Footer Implementation Guide

## Overview
The footer has been centralized into a single reusable React component that displays across all pages except the exam running portal.

## Footer Component Location
📁 **File:** `src/app/components/footer.tsx`

This is the **single source of truth** for the footer. All changes should be made here.

## Features

### 1. **Developer Name**
- Currently displays: **Sanjay Gupta**
- Location: Line 32 in footer.tsx
- To change: Update the `<p>` tag with the new name

### 2. **Social Media Links**
The footer includes 4 social media links:
- **GitHub** - https://github.com/sanjaywe6
- **LinkedIn** - https://linkedin.com/in/sanjay
- **Email** - sanjay@example.com
- **Twitter** - https://twitter.com/sanjay

All links are defined in the `socialLinks` array (lines 7-20).

### 3. **Copyright Year**
- Auto-updates annually using `new Date().getFullYear()`
- Shows current year automatically

## How to Modify the Footer

### Change Developer Name
Edit line 32 in `src/app/components/footer.tsx`:
```tsx
<p className="text-2xl font-bold text-[#0B3D91] mb-4">
  Sanjay Gupta  // ← Change this
</p>
```

### Add/Update Social Media Links
Edit the `socialLinks` array (lines 7-20):
```tsx
const socialLinks = [
  {
    name: "Github",
    url: "https://your-github-url",  // ← Update URL
    icon: Github,
  },
  // Add more links as needed
];
```

Available icons from `lucide-react`:
- Github, Linkedin, Mail, Twitter, Instagram, Facebook, YouTube, etc.

### Update Email
Update the Email link in `socialLinks`:
```tsx
{
  name: "Email",
  url: "mailto:your-email@example.com",  // ← Update email
  icon: Mail,
}
```

## Pages with Footer

✅ **Footer is displayed on:**
- Student Login (/)
- Admin Login (/admin)
- Student Dashboard (/dashboard)
- Admin Dashboard (/admin/dashboard)
- Exam Instructions (/instructions/:examId)
- Exam Results (/results/:examId)
- Student Profile (/profile)
- Create Exam (/admin/create-exam)
- Manage Questions (/admin/exams/:examId/questions)
- Admin Students (/admin/students)
- Admin Results (/admin/results)
- Admin Analytics (/admin/analytics)
- Not Found (404 - /*)

❌ **Footer is NOT displayed on:**
- Exam Interface (/exam/:examId) - Exam running portal

## Styling

The footer uses Tailwind CSS classes with:
- **Primary Color:** `#0B3D91` (blue - for name and hover effects)
- **Layout:** Centered, full-width footer with max-width container
- **Responsive:** Works on all screen sizes

## Component Structure

```
Footer Component
├── Developer Name (Sanjay Gupta)
├── Social Media Links
│   ├── GitHub
│   ├── LinkedIn
│   ├── Email
│   └── Twitter
└── Copyright Notice
    └── Auto-generated year
```

## Integration Instructions

To add the footer to a new page:

1. Import at the top of your page file:
   ```tsx
   import Footer from "../components/footer";
   ```

2. Add to the bottom of your page (before closing div):
   ```tsx
   <Footer />
   ```

3. Ensure the parent container uses flexbox with justify-between for proper spacing:
   ```tsx
   <div className="min-h-screen flex flex-col justify-between">
     {/* Your content */}
     <Footer />
   </div>
   ```

## Maintenance Notes

- **Single Source:** All footer changes are made in one file only
- **Automatic Updates:** Changes apply to all pages immediately
- **No Duplication:** Footer code exists only in footer.tsx
- **Easy Customization:** Add/remove social links, update name, change styling all in one place
