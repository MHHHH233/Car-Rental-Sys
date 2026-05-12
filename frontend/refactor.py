import os
import re

src_dir = r'c:\Users\UserDev\Desktop\Rentel car Projet\frontend\src'

# Mapping of CSS variable styles to Tailwind classes
style_map = {
    r"color:\s*'var\(--text-primary\)'": "text-foreground",
    r"color:\s*'var\(--text-secondary\)'": "text-muted",
    r"color:\s*'var\(--text-tertiary\)'": "text-ghost",
    r"color:\s*'var\(--text-main\)'": "text-foreground",
    r"color:\s*'var\(--text-muted\)'": "text-muted",
    r"color:\s*'var\(--text-ghost\)'": "text-ghost",
    r"background:\s*'var\(--bg-app\)'": "bg-background",
    r"background:\s*'var\(--bg-secondary\)'": "bg-surface",
    r"background:\s*'var\(--bg-tertiary\)'": "bg-elevated",
    r"background:\s*'var\(--bg-card\)'": "bg-surface",
    r"borderColor:\s*'var\(--border-primary\)'": "border-border",
    r"borderColor:\s*'var\(--border-secondary\)'": "border-border-subtle",
    r"borderColor:\s*'var\(--border-subtle\)'": "border-border",
    r"borderColor:\s*'var\(--border-strong\)'": "border-border-subtle",
}

def process_file(filepath):
    with open(filepath, 'r', encoding='utf-8') as f:
        content = f.read()

    original_content = content

    # Find all elements with a style prop that only contains our mapped styles
    # We will iterate through all style tags
    
    style_pattern = re.compile(r'style={{([^}]+)}}')
    
    def replacer(match):
        style_content = match.group(1).strip()
        
        classes_to_add = []
        
        # Split by comma to handle multiple styles like style={{ color: 'var(--text-primary)', background: 'var(--bg-secondary)' }}
        parts = [p.strip() for p in style_content.split(',')]
        
        unmatched_parts = []
        
        for part in parts:
            matched = False
            for regex, tailwind_class in style_map.items():
                if re.search(regex, part):
                    classes_to_add.append(tailwind_class)
                    matched = True
                    break
            if not matched:
                unmatched_parts.append(part)
        
        # If we have some unmatched parts, we must keep the style tag for those
        # If all matched, we can remove the style tag entirely
        
        new_style_str = ""
        if unmatched_parts:
            new_style_str = f"style={{{{ {', '.join(unmatched_parts)} }}}}"
            
        # We need to inject the classes_to_add into the className string
        # Since we are just replacing the style tag here, we return a special token
        # and then do a second pass to merge the tokens into classNames
        if classes_to_add:
            return f"__INJECT_CLASSES__='{' '.join(classes_to_add)}' {new_style_str}".strip()
        
        return match.group(0)

    # First pass: replace style tags and insert __INJECT_CLASSES__ tokens
    content = style_pattern.sub(replacer, content)
    
    # Second pass: merge __INJECT_CLASSES__ into existing className
    # e.g. className="flex gap-4" __INJECT_CLASSES__='text-foreground bg-surface'
    
    # regex to find className="..." and __INJECT_CLASSES__='...' in any order
    # It's easier to find the tag itself
    tag_pattern = re.compile(r'<([a-zA-Z0-9.]+)([^>]*)>')
    
    def tag_replacer(match):
        tag_name = match.group(1)
        attrs = match.group(2)
        
        if '__INJECT_CLASSES__' in attrs:
            # Extract injected classes
            inject_match = re.search(r"__INJECT_CLASSES__='([^']+)'", attrs)
            if not inject_match:
                return match.group(0)
            injected_classes = inject_match.group(1)
            
            # Remove the token
            attrs = re.sub(r"__INJECT_CLASSES__='[^']+'", "", attrs)
            
            # Find existing className
            class_match = re.search(r'className="([^"]*)"', attrs)
            if class_match:
                existing_classes = class_match.group(1)
                new_classes = f'{existing_classes} {injected_classes}'.strip()
                attrs = re.sub(r'className="[^"]*"', f'className="{new_classes}"', attrs)
            else:
                # Add className
                attrs = f' className="{injected_classes}"' + attrs
                
        return f'<{tag_name}{attrs}>'
        
    content = tag_pattern.sub(tag_replacer, content)
    
    # Fix className with template literals: className={`some-class ${...}`} __INJECT_CLASSES__='...'
    def template_tag_replacer(match):
        tag_name = match.group(1)
        attrs = match.group(2)
        
        if '__INJECT_CLASSES__' in attrs:
            inject_match = re.search(r"__INJECT_CLASSES__='([^']+)'", attrs)
            if not inject_match:
                return match.group(0)
            injected_classes = inject_match.group(1)
            
            attrs = re.sub(r"__INJECT_CLASSES__='[^']+'", "", attrs)
            
            class_match = re.search(r'className=\{`([^`]+)`\}', attrs)
            if class_match:
                existing_classes = class_match.group(1)
                new_classes = f'{existing_classes} {injected_classes}'.strip()
                attrs = re.sub(r'className=\{`[^`]+`\}', f'className={{`{new_classes}`}}', attrs)
            
        return f'<{tag_name}{attrs}>'

    content = tag_pattern.sub(template_tag_replacer, content)

    if content != original_content:
        with open(filepath, 'w', encoding='utf-8') as f:
            f.write(content)
        print(f"Updated {filepath}")

for root, dirs, files in os.walk(src_dir):
    for f in files:
        if f.endswith('.jsx'):
            process_file(os.path.join(root, f))
