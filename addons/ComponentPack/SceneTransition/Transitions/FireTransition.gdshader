shader_type canvas_item;

// The noise texture we will pass in from the inspector
uniform sampler2D noise_texture;
// The transition progress (0.0 is fully visible, 1.0 is fully invisible)
uniform float progress : hint_range(0.0, 1.0) = 0.0;
// Optional: Add a colored burn edge to the transition
uniform float edge_thickness : hint_range(0.0, 0.1) = 0.02;
uniform vec4 edge_color : source_color = vec4(1.0, 0.5, 0.0, 1.0);

void fragment() {
    float noise_val = texture(noise_texture, UV).r;
    
    // Expand the progress bounds to safely swallow exactly 0.0 and 1.0 pixels
    float threshold = progress * (1.0 + edge_thickness * 2.0) - edge_thickness;
    
    // Everything ahead of the expanded threshold is discarded
    if (noise_val > threshold) {
        discard;
    }
    
    // Draw the glowing edge if we are just behind the threshold
    if (noise_val > threshold - edge_thickness) {
        COLOR = edge_color;
    } else {
        COLOR = COLOR; 
    }
}