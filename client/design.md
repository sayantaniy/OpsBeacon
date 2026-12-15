# Design reference

Source: https://wisprflow.ai/
Page: Wispr Flow \| Voice to Text Dictation & AI Notetaker

Measured from 287 rendered elements at 2048 x 980px. This is a sample of the current document and state, not the original design source.

## Color palette

Only observed CSS colors are listed. Usage labels describe where a color was found. Hex is an sRGB preview; retain the original CSS value for its color space and transparency.

Usage | Original CSS value | sRGB hex | Observed root properties | Occurrences
--- | --- | --- | --- | ---
Text | rgb(26, 26, 26) | #1A1A1A | --text-color--text-primary | 20
Text | rgb(255, 255, 235) | #FFFFEB | --text-color--text-secondary, --background-color--background-primary | 10
Text | rgba(26, 26, 26, 0.7) | #1A1A1AB3 |  | 10
Text | rgba(26, 26, 26, 0.5) | #1A1A1A80 |  | 2
Surface | rgb(240, 215, 255) | #F0D7FF | --base-color--dawn, --text-color--text-tertiary | 5
Surface | rgb(228, 228, 208) | #E4E4D0 | --base-color--lumen-dark | 5
Surface | rgb(255, 255, 235) | #FFFFEB | --text-color--text-secondary, --background-color--background-primary | 2
Surface | rgb(26, 26, 26) | #1A1A1A | --text-color--text-primary | 2
Surface | rgb(255, 169, 70) | #FFA946 |  | 2
Surface | rgb(255, 253, 249) | #FFFDF9 |  | 1
Surface | rgb(52, 211, 153) | #34D399 |  | 1
Surface | rgb(255, 108, 76) | #FF6C4C |  | 1
Surface | rgb(3, 79, 70) | #034F46 |  | 1
Border | rgb(26, 26, 26) | #1A1A1A | --text-color--text-primary | 3
Gradient | rgba(0, 0, 0, 0.7) | #000000B3 |  | 2
Icon | rgb(26, 26, 26) | #1A1A1A | --text-color--text-primary | 48
Icon | rgb(255, 255, 235) | #FFFFEB | --text-color--text-secondary, --background-color--background-primary | 21
Icon | rgb(255, 0, 0) | #FF0000 |  | 7
Icon | rgb(228, 228, 208) | #E4E4D0 | --base-color--lumen-dark | 2
Icon | rgb(216, 0, 39) | #D80027 |  | 2
Icon | rgb(255, 255, 255) | #FFFFFF | --background-color--background-alternate | 1
Icon | rgb(254, 254, 233) | #FEFEE9 |  | 1
Icon | rgb(0, 0, 0) | #000000 |  | 1
Icon | rgb(240, 215, 255) | #F0D7FF | --base-color--dawn, --text-color--text-tertiary | 1
Icon | rgb(255, 218, 68) | #FFDA44 |  | 1

## Typography

Role | Family | Size | Weight | Line height | Tracking | Text transform
--- | --- | --- | --- | --- | --- | ---
Heading | "Eb garamond", Arial, sans-serif | 96px | 400 | 91.2px | -2.88px | none
Section heading | "Eb garamond", Arial, sans-serif | 75px | 400 | 75px | -2.25px | none
Subheading | "Eb garamond", Arial, sans-serif | 26px | 400 | 24.7px | -0.78px | none
Body | "Eb garamond", Arial, sans-serif | 32px | 400 | 30.4px | -0.96px | none

## Spacing

Value | Occurrences
--- | ---
8px | 10
12px | 12
14px | 4
16px | 72
20.8px | 2
24px | 8
32px | 7
50px | 1
55px | 1
80px | 2
100px | 1
942.9px | 2

## Layout gaps

Value | Occurrences
--- | ---
4px | 2
8px | 92
12px | 8
16px | 28
32px | 26
40px | 2

## Corner radii

Value | Occurrences
--- | ---
6px | 8
8px | 12
12px | 8
16px | 16
32px | 20
48px | 28
50% | 8
80px | 10
1600px | 8

## Shadows

No values observed in this sample.

## Motion durations

Value | Occurrences
--- | ---
0.3s | 62
0.2s | 6
0.25s | 2
0.22s | 1

## Motion easing

Value | Occurrences
--- | ---
ease | 71

### Accessible keyframe names

- spin
- flowSpin
- flowBorder
- flowPolish
- fade
- logoTicker1

## Component recipes

Computed styles for the captured state. Selectors identify sampled elements; text and placeholders come from the page. Form values are excluded. These style specimens do not reconstruct child markup or uncaptured interaction states.

### Button 1

Observed text or placeholder: Get started on Windows

```css
#nav-download {
  align-items: normal;
  backdrop-filter: none;
  background-color: rgb(240, 215, 255);
  background-image: none;
  border-bottom-color: rgb(26, 26, 26);
  border-bottom-style: solid;
  border-bottom-width: 1.06667px;
  border-left-color: rgb(26, 26, 26);
  border-left-style: solid;
  border-left-width: 1.06667px;
  border-radius: 8px;
  border-right-color: rgb(26, 26, 26);
  border-right-style: solid;
  border-right-width: 1.06667px;
  border-top-color: rgb(26, 26, 26);
  border-top-style: solid;
  border-top-width: 1.06667px;
  box-shadow: none;
  color: rgb(26, 26, 26);
  display: block;
  font-family: Figtree, Arial, sans-serif;
  font-size: 16px;
  font-weight: 600;
  gap: normal;
  justify-content: normal;
  letter-spacing: normal;
  line-height: 16px;
  opacity: 1;
  padding-bottom: 14px;
  padding-left: 14px;
  padding-right: 14px;
  padding-top: 14px;
  text-transform: none;
}
```

Ancestor backgrounds (outermost first):

Layer | Background color | Background image | Opacity
--- | --- | --- | ---
1 | rgb(255, 255, 235) | none | 1
2 | rgb(255, 255, 235) | none | 1

### Button 2

Observed text or placeholder: Get started on Windows

```css
a.button.w-inline-block {
  align-items: normal;
  backdrop-filter: none;
  background-color: rgb(240, 215, 255);
  background-image: none;
  border-bottom-color: rgb(26, 26, 26);
  border-bottom-style: solid;
  border-bottom-width: 1.06667px;
  border-left-color: rgb(26, 26, 26);
  border-left-style: solid;
  border-left-width: 1.06667px;
  border-radius: 8px;
  border-right-color: rgb(26, 26, 26);
  border-right-style: solid;
  border-right-width: 1.06667px;
  border-top-color: rgb(26, 26, 26);
  border-top-style: solid;
  border-top-width: 1.06667px;
  box-shadow: none;
  color: rgb(26, 26, 26);
  display: block;
  font-family: Figtree, Arial, sans-serif;
  font-size: 16px;
  font-weight: 600;
  gap: normal;
  justify-content: normal;
  letter-spacing: normal;
  line-height: 16px;
  opacity: 1;
  padding-bottom: 16px;
  padding-left: 24px;
  padding-right: 24px;
  padding-top: 16px;
  text-transform: none;
}
```

Ancestor backgrounds (outermost first):

Layer | Background color | Background image | Opacity
--- | --- | --- | ---
1 | rgb(255, 255, 235) | none | 1

### Card 1

Observed text or placeholder: Keyboard 45 wpm I'm getting started with the project. How would you like to set up the file? I can create a new one from

```css
div.flow_cards-wrap {
  align-items: normal;
  backdrop-filter: none;
  background-color: rgba(0, 0, 0, 0);
  background-image: none;
  border-bottom-color: rgb(26, 26, 26);
  border-bottom-style: none;
  border-bottom-width: 0px;
  border-left-color: rgb(26, 26, 26);
  border-left-style: none;
  border-left-width: 0px;
  border-radius: 0px;
  border-right-color: rgb(26, 26, 26);
  border-right-style: none;
  border-right-width: 0px;
  border-top-color: rgb(26, 26, 26);
  border-top-style: none;
  border-top-width: 0px;
  box-shadow: none;
  color: rgb(26, 26, 26);
  display: block;
  font-family: Figtree, Arial, sans-serif;
  font-size: 16px;
  font-weight: 400;
  gap: normal;
  justify-content: normal;
  letter-spacing: normal;
  line-height: 20.8px;
  opacity: 1;
  padding-bottom: 0px;
  padding-left: 0px;
  padding-right: 0px;
  padding-top: 0px;
  text-transform: none;
}
```

Ancestor backgrounds (outermost first):

Layer | Background color | Background image | Opacity
--- | --- | --- | ---
1 | rgb(255, 255, 235) | none | 1
2 | rgb(3, 79, 70) | none | 1

### Card 2

Observed text or placeholder: Formal Casual Very casual Hey, are you free for lunch tomorrow? Let’s do 12 if that works for you. Hey are you free for

```css
div.lang_card--wrap {
  align-items: center;
  backdrop-filter: none;
  background-color: rgba(0, 0, 0, 0);
  background-image: none;
  border-bottom-color: rgb(26, 26, 26);
  border-bottom-style: none;
  border-bottom-width: 0px;
  border-left-color: rgb(26, 26, 26);
  border-left-style: none;
  border-left-width: 0px;
  border-radius: 0px;
  border-right-color: rgb(26, 26, 26);
  border-right-style: none;
  border-right-width: 0px;
  border-top-color: rgb(26, 26, 26);
  border-top-style: none;
  border-top-width: 0px;
  box-shadow: none;
  color: rgb(26, 26, 26);
  display: flex;
  font-family: Figtree, Arial, sans-serif;
  font-size: 16px;
  font-weight: 400;
  gap: normal;
  justify-content: flow-start;
  letter-spacing: normal;
  line-height: 20.8px;
  opacity: 1;
  padding-bottom: 0px;
  padding-left: 0px;
  padding-right: 0px;
  padding-top: 0px;
  text-transform: none;
}
```

Ancestor backgrounds (outermost first):

Layer | Background color | Background image | Opacity
--- | --- | --- | ---
1 | rgb(255, 255, 235) | none | 1

### Card 3

Observed text or placeholder: Language: Español प्रोजेक्ट पर काम शुरू हो गया। आप इसे कैसे सेट करना चाहेंगे? यहाँ कुछ विकल्प हैं। I’m getting started w

```css
div.lang_anim-card {
  align-items: center;
  backdrop-filter: none;
  background-color: rgb(228, 228, 208);
  background-image: none;
  border-bottom-color: rgb(26, 26, 26);
  border-bottom-style: none;
  border-bottom-width: 0px;
  border-left-color: rgb(26, 26, 26);
  border-left-style: none;
  border-left-width: 0px;
  border-radius: 16px;
  border-right-color: rgb(26, 26, 26);
  border-right-style: none;
  border-right-width: 0px;
  border-top-color: rgb(26, 26, 26);
  border-top-style: none;
  border-top-width: 0px;
  box-shadow: none;
  color: rgb(26, 26, 26);
  display: flex;
  font-family: Figtree, Arial, sans-serif;
  font-size: 16px;
  font-weight: 400;
  gap: normal;
  justify-content: flow-start;
  letter-spacing: normal;
  line-height: 20.8px;
  opacity: 1;
  padding-bottom: 0px;
  padding-left: 0px;
  padding-right: 0px;
  padding-top: 55px;
  text-transform: none;
}
```

Ancestor backgrounds (outermost first):

Layer | Background color | Background image | Opacity
--- | --- | --- | ---
1 | rgb(255, 255, 235) | none | 1

## Layout measurements

Element | Width | Display | Columns | Gap | Padding (T R B L)
--- | --- | --- | --- | --- | ---
main | 2028px | block | none | normal | 0px 0px 0px 0px
section | 2028px | block | none | normal | 0px 0px 0px 0px
section | 2028px | block | none | normal | 0px 0px 80px 0px
section | 2028px | block | none | normal | 0px 0px 0px 0px
section | 2028px | block | none | normal | 0px 0px 0px 0px
section | 2028px | block | none | normal | 0px 0px 0px 0px
section | 2028px | block | none | normal | 0px 0px 0px 0px
section | 2028px | block | none | normal | 0px 0px 0px 0px
section | 2028px | block | none | normal | 0px 0px 0px 0px
section | 2028px | block | none | normal | 0px 0px 80px 0px

## Responsive conditions

- `screen and (max-width: 991px)`
- `screen and (max-width: 767px)`
- `screen and (max-width: 479px)`
- `(min-width: 768px)`
- `(max-width: 1180px)`
- `(prefers-reduced-motion: reduce)`
- `(min-width: 992px)`
- `screen and (max-width: 992px)`
- `(max-width: 991px)`
- `(min-width: 992px) and (max-width: 1199px)`
- `(max-width: 767px)`
- `(min-width: 992px) and (max-width: 1281px)`
- `(min-width: 992px) and (max-width: 1150px)`
- `(max-width: 480px)`
- `(min-width: 490px)`

## CSS custom properties

Names and values read from the root element; no new token names or ramps were generated.

Property | Value
--- | ---
--_text-collection---heading--h6 | 1rem
--background-color--background-alternate | #fff
--alpha--light--5-2 | #ffffeb0d
--_text-collection---body--regular | 1rem
--_text-collection---heading--h1 | 7.5rem
--alpha--dark--5-3 | #1a1a1a0d
--_spacing---section-radius--large | 5rem
--_text-collection---body--small | .875rem
--base-color-neutral--neutral-lighter | #ccc
--border-color--border-primary | #1a1a1a4d
--text-color--text-warning | #5e5515
--alpha--light--10 | #ffffeb1a
--alpha--light--90 | #ffffebe6
--base-color--pulse | #7f1c34
--transition-delay-d3 | 500ms
--base-color-system--error-red-dark | #7f1c34
--transition-delay-d6 | 1100ms
--_spacing---section-paddings--x-large | 10rem
--transition-ease-in | ease-in
--transition-delay-d1 | 300ms
--transition-delay-d2 | 400ms
--alpha--light--5-3 | #ffffeb0d
--_text-collection---heading--h1-small | 6rem
--base-color--signal | #ffbcf2
--background-color--background-warning | #fcf8d8
--base-color-system--error-red | #f8e4e4
--_text-collection---body--xlarge | 1.5rem
--_spacing---section-radius--tiny | 2rem
--alpha--dark--15 | #1a1a1a26
--_spacing---spacers--xx-huge | 10rem
--text-color--text-success | #114e0b
--base-color--dawn | #f0d7ff
--_text-collection---heading--h5 | 1.25rem
--transition-delay-base | 100ms
--_text-collection---font--primary-font | "Eb garamond", Arial, sans-serif
--base-color--lumen-dark | #e4e4d0
--text-color--text-secondary | #ffffeb
--text-color--text-error | #7f1c34
--alpha--dark--5-2 | #1a1a1a0d
--background-color--background-success | #cef5ca
--text-color--text-tertiary | #f0d7ff
--transition-delay-d0 | 0ms
--base-color-neutral--neutral-lightest | #eee
--_text-collection---heading--h3 | 3rem
--alpha--dark--2 | #1a1a1a05
--_text-collection---heading--h2 | 4rem
--_spacing---padding--xx-huge | 14rem
--transition-ease | ease
--background-color--background-error | #f8e4e4
--_spacing---section-radius--x-tiny | 1rem
--base-color-neutral--neutral-darkest | #111
--base-color-system--warning-yellow | #fcf8d8
--transition-ease-in-out | ease-in-out
--_text-collection---body--xsmall | .8125rem
--_text-collection---heading--h2-big | 4.6875rem
--alpha--light--2 | #ffffeb05
--transition-delay-d5 | 900ms
--background-color--background-primary | #ffffeb
--_spacing---section-paddings--medium | 6rem
--text-color--text-primary | #1a1a1a

## Capture coverage

- 0 stylesheet(s) could not be inspected. Computed styles are still measured.
- Sampling excludes hidden elements and Sitepeel tools. Offscreen rendered elements may be included. Counts refer to the sample, not the entire website.
- Colors are CSS values, not a screenshot pixel palette. Images, compositing and gradients can affect their visible appearance.
- Hover, focus, active states, other viewport sizes, iframe documents and shadow trees need separate captures.
- No inferred brand personality, invented colors, placeholder copy or unobserved code is presented as a page measurement.
