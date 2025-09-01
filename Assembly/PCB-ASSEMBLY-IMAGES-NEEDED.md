# PCB Assembly Landing Page - Required Image Assets

This document lists all the image assets needed for the PCB Assembly landing page. Please ensure all images are optimized for web use (WebP format preferred with JPEG fallbacks).

## Directory Structure
All images should be placed in: `Home/images/assembly/`

## Required Images

### Hero Section
- **hero-pcb-assembly.jpg** (800x600px)
  - High-quality image of PCB assembly process or finished PCBs
  - Should show professional manufacturing environment
  - Format: JPG/WebP, optimized for web

### Trust Indicators Icons
- **trust-experience.svg** (60x60px)
  - Icon representing experience/expertise
  - SVG format, single color (#00936d)

- **trust-quality.svg** (60x60px)
  - Icon representing quality control/certification
  - SVG format, single color (#00936d)

- **trust-shipping.svg** (60x60px)
  - Icon representing global shipping/logistics
  - SVG format, single color (#00936d)

### Portfolio Section
- **portfolio-single-sided.jpg** (300x200px)
  - Image of single-sided PCB
  - Clear, professional product shot

- **portfolio-double-sided.jpg** (300x200px)
  - Image of double-sided PCB
  - Clear, professional product shot

- **portfolio-multilayer.jpg** (300x200px)
  - Image of multilayer PCB cross-section
  - Clear, professional product shot

- **portfolio-flexible.jpg** (300x200px)
  - Image of flexible PCB
  - Clear, professional product shot

### Assembly Showcase Images
- **showcase-1.jpg** through **showcase-6.jpg** (280x120px each)
  - Various PCB assembly process photos
  - Manufacturing floor, equipment, workers
  - High quality, consistent lighting

### Order Process Icons
- **step-1.svg** (60x60px)
  - Icon representing file submission/upload
  - SVG format, single color (#00936d)

- **step-2.svg** (60x60px)
  - Icon representing quotation/document
  - SVG format, single color (#00936d)

- **step-3.svg** (60x60px)
  - Icon representing manufacturing/production
  - SVG format, single color (#00936d)

### Solutions Section Features
- **feature-sourcing.svg** (24x24px)
  - Small icon for component sourcing
  - SVG format, white color

- **feature-testing.svg** (24x24px)
  - Small icon for quality testing
  - SVG format, white color

- **feature-packaging.svg** (24x24px)
  - Small icon for packaging
  - SVG format, white color

- **feature-design.svg** (24x24px)
  - Small icon for PCB design support
  - SVG format, white color

### PCBA Solution Images
- **pcba-solution.jpg** (600x400px)
  - Professional image of PCBA manufacturing line
  - Should show SMT equipment and process

- **pcb-fabrication.jpg** (600x400px)
  - Image of PCB fabrication process
  - Clean room environment preferred

### PCBA Process Gallery
- **process-1.jpg** through **process-12.jpg** (400x200px each)
  - Individual process step photos:
    1. Solder Paste Printing
    2. Pick and Place
    3. Reflow Soldering
    4. AOI Testing
    5. Manual Testing
    6. Final Inspection
    7. THT Soldering
    8. ICT Testing
    9. Functional Testing
    10. Final Assembly
    11. Packaging
    12. Shipping

### Facilities Showcase
- **facility-1.jpg** through **facility-5.jpg** (400x250px each)
  - Professional photos of manufacturing equipment:
    1. SMT Production Line
    2. AOI Machine
    3. Wave Soldering Machine
    4. High Precision Loader Feeder Machine
    5. CNC Circuit 4-Axis Foam Cutting Machine

### Form Section
- **upload-icon.svg** (48x48px)
  - Upload/cloud icon for file upload area
  - SVG format, single color (#666)

## Existing Assets to Reference
The following assets should already exist in the project:
- `../Home/images/newIndex/pcbcart_logo.svg` - Company logo
- `../Home/images/newIndex/new/email.svg` - Email icon
- `../Home/images/newIndex/new/phone.svg` - Phone icon

## Image Optimization Guidelines

### General Requirements
- All images should be optimized for web performance
- Use appropriate compression without significant quality loss
- Provide WebP versions with JPEG fallbacks when possible
- Ensure consistent color grading across related images

### File Size Targets
- Hero images: < 200KB
- Portfolio images: < 100KB each
- Process gallery images: < 150KB each
- Icons (SVG): < 5KB each
- Facility images: < 200KB each

### Alt Text Requirements
All images must have descriptive alt text for accessibility. Examples:
- "PCB Assembly manufacturing process in clean room environment"
- "Single-sided PCB with electronic components"
- "SMT production line with automated pick and place machine"

## Stock Photo Sources
If purchasing stock photos, consider these sources:
- Getty Images
- Shutterstock
- Adobe Stock
- Unsplash (free)

Search terms:
- "PCB assembly"
- "Electronics manufacturing"
- "SMT production line"
- "Circuit board manufacturing"
- "Electronic components"
- "Clean room manufacturing"

## Implementation Notes

1. **Lazy Loading**: All images should support lazy loading for performance
2. **Responsive Images**: Consider providing multiple sizes for different screen resolutions
3. **Image Sprites**: Small icons could be combined into sprite sheets for better performance
4. **Progressive Enhancement**: Ensure the page works even if images fail to load

## Fallback Strategy
If specific images are not available:
1. Use placeholder images with appropriate dimensions
2. Ensure placeholder images maintain the design layout
3. Use solid colors or gradients that match the design theme
4. Consider using CSS-generated content for simple shapes/icons

## Brand Consistency
All images should align with PCBCart's brand guidelines:
- Professional, clean aesthetic
- Consistent color scheme (greens, blues, grays)
- High-quality, modern appearance
- Focus on technology and precision

## Legal Considerations
- Ensure all images have proper licensing for commercial use
- Document image sources and licenses
- Avoid using copyrighted images without permission
- Consider creating original photography for key sections
