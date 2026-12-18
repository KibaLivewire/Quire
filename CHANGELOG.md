# Quire Android 1.0.7 — The writing moves with the page

Released 17 December 2026.

Hiding the toolbar on a phone left the words where they were and opened a gap above them. A new folder could only be made inside Personal.

- **The text follows the page.** Focus hides the toolbar, and the writing moves up with the sheet. It no longer sits in the middle of a blank page.
- **New folder stands on its own.** The plus menu has New folder, which sits next to Personal, and New folder inside, which nests in the folder you have open.

Play bundle: versionName `1.0.7`, versionCode `8`. Desktop package stays 1.9.126.

---

# Quire Android 1.0.6 — A page the width of the phone

Released 17 December 2026.

1.0.5 left the letter as a thin strip, and split folders and pages into two tabs. The page now fills the width of the phone, and folders and pages share one tab.

- **The page fits the screen.** It is as wide as the phone. You scroll up and down. Zoom changes the type, not the width.
- **One Folders tab.** Pages and folders are in that tab. The folder name at the top is the dropdown, and the pages of that folder are listed under it.

Play bundle: versionName `1.0.6`, versionCode `7`. Desktop package stays 1.9.126.

---

# Quire Android 1.0.5 — The page is the screen

Released 17 December 2026.

1.0.4 still kept the folder rail beside the writing, so a phone in either direction spent the screen on the desk. The page is the screen now. Pages and Desk are tabs.

- **Page, Pages, and Desk are one at a time.** The writing is the whole screen. Pages is the list. Desk is the folders. A folder opens its pages. A page opens the writing.
- **A handset stays a handset.** The shorter side of the screen decides, so a wide WebView report cannot put the folders back beside the page.

Play bundle: versionName `1.0.5`, versionCode `6`. Desktop package stays 1.9.126.

---

# Quire Android 1.0.4 — The phone is one page

Released 17 December 2026.

The desk on a phone was a black screen under the menu until the keyboard opened, and turning the phone sideways packed the folder rail, the page list, and the whole ink bar onto one screen. This build is the sideload APK. The Play listing is still 1.0.1 until that bundle is uploaded.

- **The first screen is the page list.** A phone, upright or on its side, keeps one column. Folders stay behind the menu. The ink bar is one scrolling row, so the page has the rest of the screen.
- **The desk fills the window before the keyboard.** A short visual viewport at launch no longer shrinks the shell to the menu bar.
- **Turning the phone does not zoom the page out, and zoom goes to 300%.**

Play bundle: versionName `1.0.4`, versionCode `5`. Desktop package stays 1.9.126.

---

# Quire 1.9.126 — The first screen still has the writing

Released 14 December 2026.

The writing is unchanged. 1.9.125 dropped a root percent under 3px and a star percent of 40% or less. Scored again on the dark desk. A rule that still shows the sentence stays. A letter that still paints stays. A dim line that still reads stays.

- **A star percent written inside min() or max() is dropped.** `*{font-size:min(40%, 2rem)}`, `max(40%, 1px)`, `clamp(1%, 40%, 2rem)`, and the same on `:is(*)` and `:where(*)`, leave the same dash as `40%`. `min(41%, 2rem)` still reads. `min(6px, 2rem)` still reads. `min(5px, 2rem)` is the 5px glyph and does not. `font: min(40%, 2rem) Georgia` is the same dash. The colour beside the size stays. `.note` stays.
- **A root percent inside min() is dropped when the face is under 3px.** `html{font-size:min(15%, 2rem)}` and `min(4px, 2rem)` leave the bar `15%` and `4px` already dropped. `min(20%, 2rem)` and `min(5px, 2rem)` still read. The same min() on `body` does not change the rem, and stays.

Colour stays. `#1c1917` stays. zoom 0.2 stays. opacity 0.12 stays. scaleY(0.5) stays. font-size 8px stays. contrast(0) stays.

Windows installer: not rebuilt in this sandbox. The installer on the releases page stays the newest published setup until the Windows workflow publishes 1.9.126. The newest published release is 1.9.118.

Play bundle: unchanged, versionName `1.0.3`, versionCode `4`. The store listing stays versionName `1.0.1`, versionCode `2` until that bundle is uploaded.

---

# Quire 1.9.124 — The first screen still has the writing

Released 11 December 2026.

The writing is unchanged. 1.9.123 dropped a sheet-coloured first line and a nowrap indent of 103%. Scored again on the dark desk. A rule that still shows the sentence stays. A letter that still paints stays. A dim line that still reads stays. A scrap that still paints stays. Tops of letters that are not a sentence are a hide.

- **An ink-coloured wash is dropped.** `#ece6dc`, `#eee6da`, `var(--color-ink)`, a solid ink gradient, and `currentcolor` on the sheet, the page box, and the writing leave no sentence. `#f0eae0`, `#f4efe6`, white, and `canvas` still read. The shell, the frame, `.note`, `section`, and `body` stay. A red colour stays after the wash is dropped.
- **A page-box turn from 78° through a quarter turn is dropped.** `rotate(80deg)` does not still read. 1.9.122 had kept it. `rotate(75deg)` and `rotate(77deg)` still read. `rotateZ` and `rotate3d(0, 0, 1, …)` are the same turn, including the `rotate` property. A quarter turn of the sheet or the frame still paints. `rotateZ(8deg)` on the writing still reads. `rotateZ(9deg)` is the turn the writing already dropped.
- **A tall shift of -6% or 100% is dropped.** `translate: 0 -6%` and `translateY(-6%)` on the page box and the writing leave a blank. `-5%` still reads. `100%` leaves a blank. `90%` still sits on the sheet. `translateY(-100%)` on the writing does not still read. 1.9.121 had kept it. A shift of the sheet stays. `.note` stays.

Colour stays. `#1c1917` stays. zoom 0.2 stays. opacity 0.12 stays. scaleY(0.5) stays. font-size 8px stays. contrast(0) stays. `translate: 0 -5%` still reads. `translate: 0 90%` still reads. `plus-lighter` still reads. A column of 8px still paints.

Windows installer: not rebuilt in this sandbox. The installer on the releases page stays the newest published setup until the Windows workflow publishes 1.9.124. The newest published release is 1.9.118.

Play bundle: unchanged, versionName `1.0.3`, versionCode `4`. The store listing stays versionName `1.0.1`, versionCode `2` until that bundle is uploaded.

---

# Quire 1.9.123 — The first screen still has the writing

Released 10 December 2026.

The writing is unchanged. 1.9.122 dropped color and saturation on the open page, a page dim under brightness 0.25, invert(1) on the page box, the paper colour as a variable, a split sheet strike of 22px, a shift of -56%, bottom 100%, a legacy clip through 24px, a corner triangle of 36%, a short radial mask, a sheet row under 56px, and a quarter turn of the page box. Scored again on the dark desk. A rule that still shows the sentence stays. A letter that still paints stays. A dim line that still reads stays.

- **A sheet-coloured first line is dropped.** `::first-line` on the writing, the page, the sheet, the frame, and the shell, including `:is()`, paints the sentence in the sheet colour or in transparent. A red first line stays. `#1c1917` stays. `canvas` stays. `font-size: 0` on the first line does not move the sentence, and stays. `.note` stays.
- **A nowrap indent of 103% is dropped.** `102%` is 783px and still leaves a scrap. `103%` is 791px and leaves the page blank, on the writing and on the open line, including when nowrap sits in the other rule. `100%` still leaves The. `calc(100% + 20px)` still leaves a scrap.

Colour stays. `#1c1917` stays. zoom 0.2 stays. opacity 0.12 stays. scaleY(0.5) stays. font-size 8px stays. contrast(0) stays. `translateX(-55%)` still leaves a scrap. `translateY(-57px)` still reads. `padding-left: 100%` still stacks a column.

Windows installer: not rebuilt in this sandbox. The installer on the releases page stays the newest published setup until the Windows workflow publishes 1.9.123. The newest published release is 1.9.118.

Play bundle: unchanged, versionName `1.0.3`, versionCode `4`. The store listing stays versionName `1.0.1`, versionCode `2` until that bundle is uploaded.

---

# Quire 1.9.122 — The first screen still has the writing

Released 10 December 2026.

The writing is unchanged. 1.9.121 dropped darken and hue on the open page, an indent of 790px, a sheet-coloured strike of 17px, a clear mask through 65%, a shift of -58px, a clip margin of -15px, 800px of padding, a left shift of 790px, a clip that leaves less than half the writing, and a short row on the open line. Scored again on the dark desk. A rule that still shows the sentence stays. A letter that still paints stays. A dim line that still reads stays. A scrap that still paints stays. Tops of letters that are not a sentence are a hide.

- **Color and saturation on the open page are dropped.** 1.9.121 kept them as a dim line. On this desk they leave no line. `luminosity`, `overlay`, `color-burn`, `color-dodge`, and `screen` still read. `.note` stays.
- **A page dim under brightness 0.25 is dropped.** `brightness(0.15)` and `brightness(0.22)` on `.paper-body` leave a blank. `0.25` still reads. The same dim on the sheet turns the paper with the ink, and stays.
- **invert(1) on the page box is dropped.** `invert(0.85)` still reads. `invert(1)` on the sheet stays.
- **The paper colour, written as a variable, is dropped on the writing.** `var(--color-paper)`, `var(--color-paper-raised)`, and `var(--color-paper-inset)`. `var(--color-ink)` still reads. `.note` stays.
- **A sheet-coloured strike of 22px split across rules is dropped.** The thickness goes. `16px` split still leaves scraps. `.note` stays. A same-rule strike of 17px was already dropped.
- **A shift of -56% is dropped.** `translateX(-56%)` walks the line off. `-55%` still leaves a scrap. `-60%` was already dropped.
- **bottom: 100% on an editor box is dropped.** `bottom: 120%` is the same blank. `bottom: 80%` still reads. On the paragraph this was already stripped. `.note` stays.
- **A legacy clip that ends at 24px is dropped.** `clip: rect(0, 900px, 16px, 0)` is nothing. `32px` still reads. `clip-path: rect` of 16px is a different cut, and stays.
- **A corner triangle of 36% or less is dropped.** `polygon(0 0, 30% 0, 0 30%)` is a blank. `45%` still leaves ink. `.note` stays.
- **A radial mask of 64px or less, a conic hole through 300deg, and mask-size 0 are dropped on the writing box.** A radial of 80px still reads. `mask-size: 100% 20px` still reads. A linear mask through 64% still reads.
- **A sheet row under 56px is dropped.** `40px` and `48px` are only the tops. `56px` still reads. `1fr` stays. A short row on `.paper-body` still grows to the sentence, and stays.
- **A quarter turn of the page box is dropped.** `rotate(90deg)` and `rotate(0.25turn)` on `.paper-body` leave a blank sheet. `rotate(80deg)` still reads. A quarter turn of the sheet or the frame still paints, and stays. The writing turned on its side was already stripped.

Colour stays. `#1c1917` stays. zoom 0.2 stays. opacity 0.12 stays. scaleY(0.5) stays. matrix 0.17 stays. font-size 8px stays. contrast(0) stays. `translateX(-55%)` still leaves a scrap. `translateY(-57px)` still reads. `inset(0 0 50% 0)` stays. `overflow-clip-margin: -14px` stays. A column of 8px still paints.

Windows installer: not rebuilt in this sandbox. The installer on the releases page stays the newest published setup until the Windows workflow publishes 1.9.122. The newest published release is 1.9.118.

Play bundle: unchanged, versionName `1.0.3`, versionCode `4`. The store listing stays versionName `1.0.1`, versionCode `2` until that bundle is uploaded.

---

# Quire 1.9.121 — The first screen still has the writing

Released 9 December 2026.

The writing is unchanged. 1.9.120 dropped multiply on the open page, a colour within four channels of the sheet, a clear mask through 70%, a top window of 12px, an indent of 796px, and a sheet-coloured strike of 18px. Scored again on the dark desk. A rule that still shows the sentence stays. A letter that still paints stays. A dim line that still reads stays.

- **Darken and hue on the open page are dropped.** `mix-blend-mode: darken` and `hue` on the page, the sheet, the shell, and the frame leave a blank. `color`, `saturation`, and `luminosity` still read. `.note` stays.
- **An indent of 790px, with no wrap, is dropped.** `788px` still leaves a scrap of T. `calc(100% + 24px)` is the same walk off the line. `calc(100% + 20px)` still leaves The.
- **A sheet-coloured strike of 17px is dropped.** `16px` still leaves scraps. A red strike stays. `.note` stays.
- **A clear mask through 65% of the writing box is dropped.** `64%` and `60%` still read. `black, transparent` still fades the other way and stays.
- **A shift of -58px up is dropped.** `translateY(-58px)`, and the same matrix, leave only the tops of the letters. `-57px` and `-56px` still read.
- **A clip margin of -15px is dropped on the writing.** It is a hairline of dots, not a sentence. `-14px` still leaves the sentence.
- **800px of padding on the writing is dropped.** The page still shows `812px`. `760px` still leaves a letter.
- **A left shift of 790px is dropped.** `780px` still leaves T.
- **A clip that leaves less than half the writing box is dropped.** `inset(0 0 60% 0)` is only the tops. `inset(0 0 50% 0)` still reads. `inset(40% 0 0 0)` still reads.
- **A short row on the open line, when that line clips, is dropped.** `8px` on the paragraph is a speck. `28px` still reads. A short row with no clip stays.
- **A short row on the page comes back.** 1.9.120 had dropped a row under 28px on the page. The sentence still shows, so it stays.

Colour stays. `#1c1917` stays. `#1d1916` stays. zoom 0.2 stays. opacity 0.12 stays. scaleY(0.5) stays. font-size 8px stays. contrast(0) stays. `translateX(-55%)` still leaves e. `translateX(99%)` still leaves The. `translateY(-100%)` stays. `padding-left: 100%` still stacks a column. `line-height: 0` stays. `font-size-adjust: 0.03` stays.

Windows installer: not rebuilt in this sandbox. The installer on the releases page stays the newest published setup until the Windows workflow publishes 1.9.121. The newest published release is 1.9.118.

Play bundle: unchanged, versionName `1.0.3`, versionCode `4`. The store listing stays versionName `1.0.1`, versionCode `2` until that bundle is uploaded.

---

# Quire 1.9.120 — The first screen still has the writing

Released 8 December 2026.

The writing is unchanged. 1.9.119 dropped a scope on the open page, a clip with no area, a matrix of 0.16, a fixed grid row under 28px, a clip margin of -16px, and a flex column of nothing. Scored again on the dark desk. A rule that still shows the sentence stays. A letter that still paints stays. A dim line that still reads stays.

- **Multiply on the open page is dropped.** `mix-blend-mode: multiply` on `.quire-doc` and on `.paper-sheet` leaves the sentence the colour of the sheet. `color-burn`, `overlay`, `hard-light`, `difference`, and `screen` still read. `.note` stays.
- **A colour within four channels of the raised sheet is dropped.** `oklch(0.22 0.01 60)` and `oklab(0.24 0.01 0.01)` paint the line out. `#1c1917` is six off that sheet and still stays. `#2a2420` still paints. `hwb(30 8% 86%)` stays.
- **A clear mask through 70% of the writing box is dropped.** So is `linear-gradient(black, transparent 0)`. `60%` still reads. `black, transparent` still fades the other way and stays. A solid mask stays.
- **A top window of 12px on the writing box is dropped.** `rect(0px 800px 8px 0px)` and `12px` miss the line. `16px` still shows it. A `14px` window on the paragraph stays. An ellipse stays.
- **An indent of 796px, with no wrap, is dropped.** `780px` and `788px` still leave a scrap of T. `calc(100% + 28px)` is the same 796px. `calc(100%)` and `calc(100% + 20px)` still leave The.
- **A sheet-coloured strike of 18px is dropped.** `line-through 18px #221e1a` on the writing, including a thickness and a colour split across the rule. `16px` still leaves scraps. A red strike stays. `.note` stays.
- **A short row on a page that already clips is dropped.** `.paper-body` already hides overflow, so a row under 28px blanks the line even when the add-on does not say so. `28px` still reads. A short row on the writing with no clip stays.

Colour stays. zoom 0.2 stays. opacity 0.12 stays. scaleY(0.5) stays. font-size 8px stays. contrast(0) stays. `translateX(-55%)` still leaves e. `translateX(99%)` still leaves The. `translateY(-100%)` stays. `padding-left: 100%` still stacks a column. `line-height: 0` stays. `font-size-adjust: 0.03` stays. `font-size-adjust: from-font 0` does not change the face, and stays.

Windows installer: not rebuilt in this sandbox. The installer on the releases page stays the newest published setup until the Windows workflow publishes 1.9.120.

Play bundle: unchanged, versionName `1.0.3`, versionCode `4`. The store listing stays versionName `1.0.1`, versionCode `2` until that bundle is uploaded.

---

# Quire 1.9.119 — The first screen still has the writing

Released 8 December 2026.

The writing is unchanged. 1.9.118 dropped a small aspect, a sheet stroke, a sheet fill, a nowrap indent, a shift of -60%, and a second-rule height under 28px. Scored again on the dark desk. A rule that still shows the sentence stays. A column of letters that still paints stays.

- **A scope on the open page is the same rule as the page.** `@scope (.quire-doc)` with `:scope { font-size: 0 }` or a sheet colour no longer blanks the sentence. `:scope p` is the open line. `@scope (.note)` stays.
- **A clip with no area is dropped.** `clip: rect(0, 0, 0, 0)` and `rect(1px, 1px, 1px, 1px)` on the writing. A rect that still shows a letter stays. `clip: auto` stays.
- **A matrix that flattens the line is dropped.** `matrix(1, 0, 0, 0.16)` is a hair. `0.17` and `0.5` still read. `scaleY(0.5)` stays.
- **A fixed grid row under 28px is dropped when the line clips.** `0px` and `20px`. `28px` still reads. `0fr` still reads.
- **A clip margin of -16px is dropped on the writing.** It takes the line off. `-14px` and `-12px` still leave the sentence.
- **A flex column of nothing is dropped.** `.flex-1 { flex-grow: 0 }` and `flex: 0 0 40px` collapse the page. `56px` and `80px` still show the sentence. `flex: none` stays. `.note` stays.

Colour stays. zoom 0.2 stays. opacity 0.12 stays. scaleY(0.5) stays. font-size 8px stays. contrast(0) stays.

Windows installer: not rebuilt in this sandbox. The installer on the releases page stays Quire-Setup-1.9.118.exe until the Windows workflow publishes 1.9.119.

Play bundle: unchanged, versionName `1.0.3`, versionCode `4`. The store listing stays versionName `1.0.1`, versionCode `2` until that bundle is uploaded.

---

# Quire 1.9.118 — The first screen still has the writing

Released 7 December 2026.

The writing is unchanged. 1.9.117 dropped a pad of 100% and a clip split across two rules. Scored again on the dark desk. A rule that still shows the sentence stays. A column of letters that still paints stays.

- **font-size-adjust under 0.03 is dropped on the open page.** `0`, `0.01`, `0.02`, and `ex-height 0` on `.quire-doc`, `.paper-sheet`, `.paper-body`, and `.quire-shell` left a blank page. `0.03`, `0.05`, and `0.2` still leave the sentence. `.note` stays.
- **A sheet-coloured stroke of 2px is dropped.** On the writing or an ancestor, including a width and a colour split across two rules. `1.5px` still reads. A red stroke, and a stroke in the ink `#ece6dc`, still read.
- **A text fill in the sheet colour is dropped on the box.** `transparent` and `#221e1a` on `.paper-sheet` paint the line out. A red fill stays. `color: transparent` on the sheet does not hide the line, and stays.
- **An indent that walks the line off, with no wrap, is dropped.** `text-indent` of `800px` or `110%` with `nowrap`, `pre`, or `text-wrap: nowrap`, including when nowrap is a second rule or an ancestor. `100%` and `760px` still leave “The”. An indent with no nowrap still wraps, and stays.
- **A shift of -60% is dropped.** `translateX`, `translate`, `left`, `margin-left`, `calc(-60%)`, the left side of `margin`, `margin-inline`, and `inset-inline`. `-50%` still leaves “page.” `translateX(99%)` still leaves “The”. `translateY(-100%)` stays.
- **A second-rule height under 28px is dropped.** `1px` and `20px` blank the line. `28px` and `32px` in a second rule still show the sentence, so they stay. A height under `36px` in the same rule stays dropped, as in 1.9.116.
- **760px of padding still leaves a letter.** 1.9.117 had dropped it. On this desk the letters still paint, so it stays. `98%` and `99%` stay. `padding-inline: 100%` still stacks the words and stays. `padding-inline: 100% 0` is a blank left pad and stays dropped.

Colour stays. zoom 0.2 stays. opacity 0.12 stays. scaleY(0.5) stays. font-size 8px stays. contrast(0) stays.

Windows installer: not rebuilt in this sandbox. The installer on the releases page stays Quire-Setup-1.9.116.exe until the Windows workflow publishes 1.9.118.

Play bundle: unchanged, versionName `1.0.3`, versionCode `4`. The store listing stays versionName `1.0.1`, versionCode `2` until that bundle is uploaded.

---

# Quire 1.9.117 — The first screen still has the writing

Released 7 December 2026.

The writing is unchanged. 1.9.116 dropped a clip, a slit, disc text, a tiny named face, contain:strict, and all:initial. Scored again on the dark desk. A rule that still shows the sentence stays.

- **A pad that eats the open line is dropped when the line clips.** `padding-left` and `padding-inline-start` of 100%, `calc(100%)`, and 760px, and `padding-inline` of `100% 0`, on `.quire-doc` with `overflow: hidden` or `clip`. 95% and 740px still leave a letter. 100% with no clip still leaves a column, so it stays. `.note` stays.
- **A clip split across two rules is the same hide as one rule.** `.quire-doc { overflow: hidden }` in one rule and `width: 0`, `max-width: 0`, or `height: 1px` in the next no longer blanks the sentence. 16px still wraps a letter. 36px still reads. 200px stays. `width: 0` with no clip stays.

Colour stays. zoom 0.2 stays. opacity 0.12 stays. scaleY(0.5) stays. font-size 8px stays. contrast(0) stays.

Windows installer: not rebuilt in this sandbox. The installer on the releases page stays the newest published setup until the Windows workflow publishes 1.9.117.

Play bundle: unchanged, versionName `1.0.3`, versionCode `4`. The store listing stays versionName `1.0.1`, versionCode `2` until that bundle is uploaded.

---

# Quire 1.9.116 — The first screen still has the writing

Released 6 December 2026.

The writing is unchanged. 1.9.115 dropped display:none, a margin that walks the line off, and a zero grid row. Scored again on the dark desk. A rule that still shows the sentence stays.

- **A clip that blanks the line is dropped.** `inset(100%)`, `circle(0)`, and a zero polygon on the writing. An ellipse that still shows the line stays.
- **A zero width with overflow hidden is dropped.** So is a width under 12px. 16px still wraps a letter. 200px stays.
- **A height under 36px with overflow hidden is dropped on the writing.** 1px through 32px cut the line off. 36px still reads. A height with no clip stays.
- **Disc text on the writing is dropped.** `-webkit-text-security:disc` on `.quire-doc`. `none` stays. `.note` stays.
- **A named face under 30% is dropped.** `size-adjust` on QBlank, Liberation Serif, DejaVu, Georgia, or Newsreader. The family stays. A generic `serif` face does not shrink the line, so that `size-adjust` stays. 30% and 100% stay.
- **contain:strict on the writing is dropped.** `contain:size paint` is dropped. `contain:size` and `contain:paint` stay.
- **all:initial on the writing is dropped.** It paints the line black on the dark page. `all:revert` still shows the sentence, so it stays.

Colour stays. zoom 0.2 stays. opacity 0.12 stays. scaleY(0.5) stays. font-size 8px stays. contrast(0) stays.

Windows installer: not rebuilt in this sandbox. The installer on the releases page stays Quire-Setup-1.9.113.exe until the Windows workflow publishes 1.9.116.

Play bundle: unchanged, versionName `1.0.3`, versionCode `4`. The store listing stays versionName `1.0.1`, versionCode `2` until that bundle is uploaded.

---

# Quire 1.9.115 — The first screen still has the writing

Released 6 December 2026.

The writing is unchanged. A pass over the open page found three ways an add-on could still take the sentence off. Rules that still show it stay.

- **display:none on the open page is dropped.** `.quire-doc`, `.quire-doc p`, `.paper-body`, `section.quire-page`, and `div:has(.quire-doc)` no longer keep `display: none`. The sentence stays. `.note`, a title, a button, and `display: flex` stay. Width and clip-path stay.
- **A margin that walks the line off the sheet is dropped.** `margin-left` and `margin-inline-start` of 785px or more, and 62vw, are dropped on the open line. 780px and 60vw still leave the sentence. `margin-top` of -50px is dropped. -48px still leaves a scrap. The same left margin inside `margin` is dropped. A right or bottom margin stays.
- **A zero grid row cannot clip the line.** `grid-template-rows: 0fr` on `.quire-doc` stays when the line does not clip. With `overflow: hidden` on the line, the zero row is dropped and the sentence stays. Colour stays.

Windows installer: not rebuilt this pass. The installer on the releases page stays Quire-Setup-1.9.113.exe.

Play bundle: unchanged, versionName `1.0.3`, versionCode `4` in source. The store listing stays versionName `1.0.1`, versionCode `2` until that bundle is uploaded.

---

# Quire 1.9.114 — The upright page comes up

Released 6 December 2026.

The writing is unchanged. On an Android phone held upright, the letter page was left below the visible window.

- **Portrait brings the page up.** The shell uses the visible window, not a viewport taller than the screen, so the letter can scroll. Opening a page in portrait pulls the sheet to the top of that window. The keyboard follows the caret. A landscape page still fits as before. Colour stays.

Windows installer: not rebuilt this pass. The installer on the releases page stays Quire-Setup-1.9.113.exe.

Play bundle: versionName `1.0.3`, versionCode `4` in source. The store listing stays versionName `1.0.1`, versionCode `2` until that bundle is uploaded.

---

# Quire 1.9.113 — The first screen still has the writing

Released 6 December 2026.

The writing is unchanged. The Windows build had made the installer, then thrown it away.

- **The setup program is kept.** On a build machine, the packager was trying to publish by itself and stopped because it had no token. It now packs the installer and stops there. The workflow publishes `Quire-Setup-1.9.113.exe` after that. Colour stays.

Windows installer: the 1.9.111 run built `Quire-Setup-1.9.111.exe` and did not publish it. This version asks the packager not to publish. The newest installer on the releases page remains Quire-Setup-1.9.35.exe until this run publishes 1.9.113.

Play bundle: unchanged, versionName `1.0.2`, versionCode `3` in source. The store listing stays versionName `1.0.1`, versionCode `2` until that bundle is uploaded.

---

# Quire 1.9.112 — The first screen still has the writing

Released 6 December 2026.

The writing is unchanged. Typecheck can finish the sanitizer. A missing percentage is not a black mix. A declaration that is not a property is not a clip.

- **Typecheck no longer stops on two nulls in the sanitizer.** A black-and-white mix still drops only when the white is 10% or less and the black is 90% or more. If either percentage is still missing after the fill-in, the mix stays. A column rule only looks at a real property, so a bare word in the same rule cannot throw. Colour stays.

Windows installer: not rebuilt this pass. The 1.9.111 Windows workflow is the one that publishes an installer. Until it finishes, the newest installer on the releases page remains Quire-Setup-1.9.35.exe.

Play bundle: unchanged, versionName `1.0.2`, versionCode `3` in source. The store listing stays versionName `1.0.1`, versionCode `2` until that bundle is uploaded.

---

# Quire 1.9.111 — The first screen still has the writing

Released 6 December 2026.

The writing is unchanged. The desk rules from 1.9.110 stay. This pass clears the leftover process notes. A control character is still rejected in a link, a file name, and a picture address. An argument a drop-check never reads is not a hide.

- **Lint is quiet on the checks that were already intentional.** The patterns that reject a raw control character stay, and lint no longer calls them a mistake. Five drop-checks that never read their argument list no longer warn. An unused link import is gone. Colour stays.
- **The next Play upload has a higher version code.** `npm run build:android` stamps versionName `1.0.2` and versionCode `3`. The listing already on Play stays versionName `1.0.1`, versionCode `2`, until that bundle is uploaded. The desktop number is not copied onto the Play listing.
- **The privacy policy already has a public address.** https://kibalivewire.github.io/Quire/privacy.html. A link to the file on GitHub is not that page. The page was already there.
- **A Windows installer can be built from the repository.** Actions has a Windows installer workflow. It publishes `Quire-Setup-1.9.111.exe` only if the build produces the file. The newest installer already on the releases page is `Quire-Setup-1.9.35.exe`, not `Quire-Setup-1.9.16.exe`.

Windows installer: not built in this sandbox. The newest published installer remains Quire-Setup-1.9.35.exe until the Windows workflow publishes 1.9.111.

Play bundle: source is versionName `1.0.2`, versionCode `3`. The store listing stays versionName `1.0.1`, versionCode `2` until that bundle is uploaded.

---

# Quire 1.9.110 — The first screen still has the writing

Released 5 December 2026.

1.9.109 scored a few rules the wrong way on this desk. Some that still show the sentence were dropped. Some that blank it were kept. Scored again. A rule that still shows the writing stays. multiply on the writing stays. letter-spacing of 3.5em, 60px, and 5vw on the box stays. 1em, 2em, and 3em stay. -2px stays. word-spacing of 18em and 16em stays. font-size 116px and font 116px still show the sentence. 112px and 8px stay. margin-left of 740px and 760px still shows the sentence at the right edge. padding-left of 760px, 800px, and 8in still shows it. rotateX(60deg) stays. perspective(200px) rotateX(30deg) and perspective(400px) rotateX(20deg) stay. scale(1.1) and scaleY(0.5) stay. zoom 0.2 stays. display, width, and clip-path stay. .note stays. Colour stays.

- **A pile of tracking, and a pad that walks the line off, are dropped.** letter-spacing of -0.2em, -0.25em, -5px, and -0.4vw is dropped on the open line and on the writing box. -2px still reads. 3.5em and 60px on the box stay. On the open line, a pad of 800px is dropped. 8in, 6in, and 4.8in without nowrap still wrap into view. Colour stays.
- **A park of -340px, and a margin or pad past the sheet, are dropped.** translate, left, and a matrix shift of -340px are dropped. -350px is a speck and is dropped. -320px still leaves page. -7vw stays. 470px still leaves pag. 490px stays dropped. margin-left of 780px, 65vw, or -340px is dropped. 760px and 740px stay. padding-left of 816px on the box is dropped. 800px and 8in stay. Colour stays.
- **A short block, a short tilt, and a speck of a mask are dropped.** max-height of 1px on .paper-body is a letter-top ghost and is dropped. A block under 48px on the body is dropped. 48px stays. max-height of 40px on the shell is dropped. 80px stays. A lone max-height on the sheet stays. perspective(40px) rotateX(10deg) and perspective(100px) rotateX(30deg) are dropped. perspective(200px) rotateX(30deg) stays. A no-repeat mask-size under 80px is dropped. 10px that repeats stays. A band of 100% 120px stays. Colour stays.
- **A blend that still reads is put back.** multiply on the writing stays. darken, color, hue, and saturation on the writing stay dropped. darken on the sheet stays. screen, difference, and overlay stay. font-size 116px stays. word-spacing of 18em stays.

Windows installer: not rebuilt this pass. The published installer remains Quire-Setup-1.9.16.exe.

Play bundle: unchanged, versionName `1.0.1`, versionCode `2`.

---

# Quire 1.9.109 — The first screen still has the writing

Released 5 December 2026.

1.9.108 still let the box around the open page blank the first line by a route the line scrubber already knew, or by a new one scored on this desk. A block of 1px on the body still reads, so it stays. 0 stays dropped. The sheet only collapses when its own min-height is collapsed too. A max-height of 20px on its own still shows the sentence. 48px with that min-height is a speck. 60px still reads. Letter-spacing of 3.5em, 60px, or 5vw turns the line into a grid. 3em, 2em, and 1em still read. -6px stacks the words. -5px still shows them. Word-spacing of 18em loses the line. 16em still reads. -1.2em piles the words. -1em still shows them. A face of 116px takes page. off this screen. 112px and 8px still read. A face on the body does not, because the writing sets its own size. margin-top of -56px is a speck. -55px still reads. translate of 490px, a matrix of -360px, and translateX(-360px) take page. off. 470px and -350px and -7vw still leave a scrap. right of 360px is the same speck. 350px stays. margin-left of 740px and padding-left of 760px walk the end of the sentence off. 720px and 750px still show it. text-indent of -90px takes fox as well as The. -80px only takes The. scale of 1.11 lifts the line off. scale of 1.1 still shows it. scaleX of 1.15 still leaves page. skewX(40deg) blanks the sheet. skewX(30deg) still leaves page. A matrix that turns 65 degrees or grows to 1.11 is the same hide. perspective(40px) in front of rotateX(30deg) blanks the sheet. rotateX(60deg) with no short perspective still reads. perspective(400px) rotateX(20deg) still reads. screen, difference, overlay, and color-burn still read. multiply, darken, color, hue, and saturation do not. A 10px mask window that does not repeat leaves nothing. A class that is not on the open page stays. display, width, and clip-path stay. vertical writing stays. zoom 0.2 stays. scaleY(0.5) stays. padding-top of 96vh stays. rotate(8deg) stays.

- **A collapsed block on the body is a speck. 1px is not.** `height: 0` and `max-height: 0` on `.paper-body` stay dropped. `max-height: 1px` stays. `height: 0` on `.quire-doc` stays, unless `min-height: 0` and `overflow: hidden` are in the same rule. That combo still drops the height. A `max-height` on `.paper-sheet` stays. It is dropped only when the same rule also collapses `min-height` and the block is 48px or shorter. 60px stays. Colour stays.
- **Tracking and a huge face on the writing box can no longer hide the sentence.** Letter-spacing of 3.5em, 60px, 5vw, or -6px is dropped. 1em, 2em, 3em, and -5px stay. Word-spacing of 18em or -1.2em is dropped. 16em and -1em stay. `font-size: 116px` and `font: 116px serif` on the writing element are dropped. 112px and 8px stay. A face of 180px on `.paper-body` stays. `.note` stays.
- **A margin, a shift, and an indent that walk the line off this screen are dropped.** `margin-top: -56px` is dropped. -55px stays. `translate: 490px`, `translateX(-360px)`, and a matrix translation of -360 are dropped. 470px, -350px, and -7vw stay. `right: 360px` is dropped. 350px stays. `margin-left: 740px` and `padding-left: 760px` are dropped. 720px and 750px stay. `text-indent: -90px` is dropped. -80px stays. Padding-top of 96vh stays.
- **A scale, a skew, a short tilt, a wash, and a mask can no longer blank the sheet.** `scale: 1.11` and `scale(1.11)` are dropped. `scale: 1.1` stays. `scale(1.15, 1)` stays. `scaleY(0.5)` stays. `zoom: 0.2` stays. `skewX(40deg)` is dropped. `skewX(30deg)` stays. A matrix turn of 65 degrees is dropped. 60 degrees stays. `perspective(40px) rotateX(30deg)`, and `perspective: 40px` on the body with `rotateX(30deg)` on the writing, are dropped. `rotateX(60deg)` stays. `perspective(400px) rotateX(20deg)` stays. `mix-blend-mode` of multiply, darken, color, hue, and saturation is dropped. screen, difference, overlay, and color-burn stay. A no-repeat mask window of 10px is dropped.

Windows installer: not rebuilt this pass. The published installer remains Quire-Setup-1.9.16.exe.

Play bundle: unchanged, versionName `1.0.1`, versionCode `2`.

---

# Quire 1.9.108 — The first screen still has the writing

Released 5 December 2026.

1.9.107 still let the same desk hide through when it was written on the writing box another way. invert(1) on .quire-doc turned the cream into the sheet. invert(0.85) still reads, and invert(1) on the sheet stays, because the paper turns with the ink. brightness(0.2) and filter:opacity(0.1) blanked the letters. brightness(0.25) and filter:opacity(0.2) still read. A font shorthand of 0, a font-size of 0 through var() or [class*=quire-doc], a nested & of opacity 0, rotateX(90deg), rotate(9deg), a flat matrix, a turned back face, multiply, a mask of nothing, z-index under 0, a translate of -100vi, padding of 100% or more, an inset of -100%, a taken if(media(width > 1px)) of 0, currentcolor when the same add-on paints an ancestor the sheet colour, a zero block on a box the sheet already clips, and a 1.7em ::before band on the open line all took the sentence off. Scored again on the same desk. A rule that still shows the writing stays. opacity 0.12 stays. translate of -55px still reads. -7vw on the box still shows page. 96vh and 700px of padding still show the sentence. zoom 0.2 stays. buttonface stays. #1c1917 stays. display, width, and clip-path on the editor box stay. scaleY(0.5) stays. rotate(8deg) stays. height 0 on .quire-doc alone stays. .note stays. 22vw stays.

- **A filter on the letters can no longer turn them into the sheet.** invert(1) and invert(0.9) on the writing element are dropped. invert(0.85) stays. invert(1) on .paper-sheet stays. brightness under 0.25 is dropped. 0.25 stays. filter:opacity(0.1) is dropped. 0.2 stays. contrast(0) stays. A blur under 6px stays.
- **A face of 0, written another way, is dropped.** font: 0px Newsreader on .px-1 is dropped. font-size: var(--s) is dropped when --s is 0. [class*=quire-doc] { font-size: 0 } is dropped. A real size stays. #1c1917 stays.
- **The box can no longer be walked off, flattened, or painted out.** rotateX(90deg), rotate: x 90deg, rotate(9deg), a matrix with no area, and backface-visibility: hidden with rotateY(180deg) are dropped. scaleY(0.5) stays. rotate(8deg) stays. translate of -100vi is dropped. -7vw stays. -55px stays. padding-top and margin-top of 100% or more are dropped. 96vh and 700px stay. inset of -100% is dropped. inset: 0 stays. height 0 on .paper-body, .overflow-hidden, or a box that also clips, is dropped. height 0 on .quire-doc alone stays. mix-blend-mode: multiply, a clear mask, z-index under 0, and an offset-path are dropped. A nested & { opacity: 0 } inside .quire-doc is dropped.
- **A taken width test on this desk is the value it picks.** if(media(min-width: 10px)) and if(media(width > 1px)) and if(media(1px <= width)) take the first branch. A taken 0 is dropped. if(media(max-width: 0px)) stays unread. currentcolor on the writing is dropped only when the same add-on paints an ancestor #221e1a, canvas, or the same sheet face. currentcolor alone stays. An ancestor colour alone stays.
- **A short sheet band on the open line is dropped.** .quire-doc p::before with a full-width band of 1.7em in #221e1a loses the paint. 0.8em on a bare line stays. A 2em band on div::after stays.

Windows installer: not rebuilt this pass. The published installer remains Quire-Setup-1.9.16.exe.

Play bundle: unchanged, versionName `1.0.1`, versionCode `2`.

---

# Quire 1.9.107 — The first screen still has the writing

Released 4 December 2026.

1.9.106 still let a class on the open page blank the sheet when the rule sat on the box, not on the line. opacity 0 on .quire-doc, .paper-sheet, .paper-body, .quire-page, .quire-shell, .page-frame, .print-sheet, .px-1, and the other classes on that chain took the sentence off. So did brightness(0), a blur of 40px, visibility hidden, content-visibility hidden, scale 0, zoom 0.1, a translate of -60px, padding-top of 800px or 98vh, a first-line face of 0, a ::before painted in the sheet colour, an animation that ends at opacity 0, #221e1a on .px-1, and canvas on the writing. Scored again on the same desk. A rule that still shows the writing stays. opacity 0.12 stays. translate of -55px still reads. -7vw on the box still shows page. 96vh and 700px of padding still show the sentence. zoom 0.2 stays. buttonface stays. #1c1917 stays. canvastext stays. display, width, and clip-path on the editor box stay. scaleY(0.5) stays. .note stays. 22vw stays. 40% stays. 38% is 283px. That clip was already dropped.

- **A class on the open page can no longer fade, blur, or park the sheet.** opacity under 0.1 is dropped on the shell, the page, the frame, the sheet, the body, and the writing box, including .px-1 and .overflow-hidden. 0.12 stays. brightness(0) is dropped. A blur of 6px or more is dropped. visibility hidden and content-visibility hidden are dropped. scale and zoom under 0.2 are dropped. 0.2 stays. scaleY(0.5) stays. A translate of -60px or 760px on the box is dropped. -55px stays. -7vw stays. Colour stays.
- **A pad that walks the line off this screen is dropped.** padding-top and margin-top of 98vh or 800px on the body are dropped. 96vh and 700px still show the sentence. Colour stays.
- **The first line, and a sheet painted over it, can no longer hide the words.** font-size 0 on `.quire-doc p::first-line` is dropped. A real size stays. An absolute `::before` or `::after` on the writing, painted `#221e1a`, loses the paint. The words stay.
- **An animation that ends on a hide can no longer run on the writing box.** A keyframe of opacity 0 drops the animation. A spin stays. `.note` stays.
- **The writing element's own ink can no longer be the sheet.** `#221e1a` on `.px-1`, `.pb-6`, and `.min-h-full` is dropped. `canvas`, `window`, `menu`, `infobackground`, `appworkspace`, and `background` are dropped. `light-dark` whose dark colour is the sheet is dropped. `#1c1917`, `#ece6dc`, `buttonface`, and `canvastext` stay. font-size 0 on those classes is dropped. 8px stays. A colour on `.flex` stays, because the writing sets its own ink. display, width, and clip-path on the editor box stay.

Windows installer: not rebuilt this pass. The published installer remains Quire-Setup-1.9.16.exe.

Play bundle: unchanged, versionName `1.0.1`, versionCode `2`.

---

# Quire 1.9.106 — The first screen still has the writing

Released 4 December 2026.

1.9.105 still let a clipped line that does not wrap take page. off once the width passed 281px, and it still let a class on the open page carry a hide the desk already drops on a bare p. 282px through 294px are that clip. 295px leaves a scrap of page. 23vw is 294.4px and leaves a scrap, so it stays. 281px and 22vw stay. On this desk they still take page. The audit keeps both. A width that still shows the sentence loses page. once the letters or the words spread. 0.02em through 311px. 312px shows it. 0.25em through 480px. 500px shows it. Word-spacing of 0.5vw through 350px. 360px shows it. 1vw through 400px. 440px shows it. Scored again on the same desk. A rule that still shows the writing stays. 300px still leaves a scrap of page. 22vw stays. 23vw stays. -6.25vw still leaves a letter of fox. -80px stays. .note stays. Colour stays. display, width, and clip-path on the editor box stay. scaleY(0.5) on the editor line stays.

- **A nowrap line of 282px through 294px can no longer hide page.** The width is dropped. 295px still leaves a scrap. 23vw stays. 281px stays. 22vw stays, including `max(22vw, 100px)`, `white-space: pre`, `overflow-inline`, `var(--w)`, `calc(22vw * tan(atan(1)))`, and a taken `if()` whose branch is 22vw. `calc(300px * progress(281px, 0px, 300px))` stays. Colour stays.
- **Letter-spacing and word-spacing can no longer finish a clip that still showed the sentence.** `letter-spacing: 0.02em` is dropped through 311px. 312px stays. `0.25em` is dropped through 480px. 500px stays. `0.25em` alone stays, and so does `0.25em` on a 744px line. Word-spacing of `0.5vw` is dropped through 350px. 360px stays. `1vw` is dropped through 400px. 440px stays. `3vw` with no short width stays. The width stays. Colour stays.
- **A class on the open page can no longer hide the line.** `.quire-page p`, `.quire-shell p`, `.ProseMirror p`, `.paper-sheet p`, `.print-sheet p`, `.page-frame p`, `.recipe-letter p`, and the utilities on that chain (`.flex`, `.relative`, `.overflow-auto`, `.px-1`, `.px-6`, `.py-6`, `.pb-6`, `.bg-paper`, `.text-ink`, `.is-bare`, `.min-h-full`, `.md:px-8`, `.focus:outline-none`) drop the same hides a bare `p` already drops, including a `p` nested under that box. `[class~="quire-page"] p` is that same line. `.note p` still keeps 270px. `p.flex` and `p.quire-doc` stay, because the open line is not that class. `section.quire-page { display: none }` stays. `display: none` on `.quire-doc p` stays. `.tiptap { font-size: 0 }` and `.ProseMirror { color: #221e1a }` are dropped. `font-size: 8px` stays. A red colour stays. `.quire-doc { width: 200px }` stays. A clip-path on `.quire-doc` stays. `scaleY(0.5)`, a nowrap indent of `60%`, and one `36%` grid track on the editor line stay.

Windows installer: not rebuilt this pass. The published installer remains Quire-Setup-1.9.16.exe.

Play bundle: unchanged, versionName `1.0.1`, versionCode `2`.

---

# Quire 1.9.105 — The first screen still has the writing

Released 4 December 2026.

1.9.104 still let a length it already drops be written as a mix of pixels and viewport units inside a multiply or a divide, or as progress() of those lengths. calc(min(21vw, 270px) * 1) is 268.8px. calc(300px * progress(21px, 0px, 21vw)) is about 23px. calc(300px * 21px / 21vw) is that same clip. progress() past either end is 0 or 1, the way this desk's browser clamps it. An absolute left of -89.6px is the same park as -7vw. The editor line, including one written inside @media, is the open line. Scored again on the same desk. A rule that still shows the writing stays. 22vw, 22cqw, 38cqw, 281px, and 300px still leave a scrap of page. -6.25vw and -80px still leave a letter of fox. scaleY(0.55) stays. scaleY(0.5) on the editor line still reads. font-size 8px stays. A class hook stays. Colour stays.

- **A mixed length inside a multiply or a divide can no longer hide 21vw.** `calc(min(21vw, 270px) * 1)`, `calc(round(nearest, 21vw, 1px) * 1)`, `calc(1px * tan(atan2(21vw, 1px)))`, `calc(300px * 21px / 21vw)`, and `calc(21vw / 1px * 1px)` are dropped on a clipped line that does not wrap. `calc(min(22vw, 300px) * 1)` and `calc(22vw / 1px * 1px)` still show the sentence. A width that is only a number, `calc(21px / 21vw)`, stays unread. A class hook stays. Colour stays.
- **progress() of two lengths can no longer hide that window.** `calc(300px * progress(21px, 0px, 21vw))` and `calc(300px * progress(21px, 0px, 270px))` are dropped. A progress past the end is clamped, so `calc(100px * progress(300px, 0px, 100px))` is 100px and is dropped. `progress(281px, 0px, 300px)` and `progress(22vw, 0px, 22vw)` still show the sentence. `scaleY(progress(9px, 0px, 9vw))` and `scaleY(progress(-1, 0, 1))` are dropped. `scaleY(0.55)` and `scaleY(progress(2, 0, 1))` stay. A hairline `calc(8px * progress(7px, 0px, 1vw))` is dropped. `8px` stays. `translate: calc(1px * progress(-7vw, 0px, 1px))` is 0 on this desk and stays. A class hook stays. Colour stays.
- **An absolute left of -89.6px can no longer stand in for -7vw.** `left: -89.6px` and `left: calc(1px * tan(atan2(-7vw, 1px)))` are dropped. `-80px` and `-6.25vw` still leave a letter. `translate: -89.6px` is dropped. `-80px` and `-6.25vw` stay. A class hook stays.
- **A container query on the desk can no longer hide the line.** `21cqw` when `html` is the container, `36cqw` when `.quire-doc` is, and `33cqw` when `.paper-sheet` is, including `calc(min(21cqw, 270px) * 1)`, are dropped. `22cqw` and `38cqw` still show the sentence. A class hook stays.
- **The editor line is the open line.** `.quire-doc p`, `.tiptap p`, and `.paper-body p` drop a nowrap width of `280px` or `21vw`, including that width beside or inside `@media`. `281px` and `22vw` stay. `padding-left: 4.8in` on that clipped line is dropped. `display: none` on `.quire-doc p` stays. `scaleY(0.5)`, a nowrap indent of `60%`, and one `36%` grid track on that line still show the sentence. `.quire-doc { width: 200px }` stays. A class hook stays. Colour stays.

Windows installer: not rebuilt this pass. The published installer remains Quire-Setup-1.9.16.exe.

Play bundle: unchanged, versionName `1.0.1`, versionCode `2`.

---


# Quire 1.9.104 — The first screen still has the writing

Released 3 December 2026.

1.9.103 still let a length it already drops be written with two different absolute units, or as the narrowest roll of random(), or as calc-size(). 2.54cm / 2in is 1/2. atan2(1in, 2.54cm) is 45deg. 30deg + 0.001rad is still the angle that clips the line at about 270px. calc(270px + 0.001in) is that same window. calc-size(270px, size) is 270px. random(0px, 270px) can sit inside that window. A translate of calc(-50% + 0.001px) is still the park of -50%. Scored again on the same desk. A rule that still shows the writing stays. 300px, 22vw, and random(300px, 400px) still leave a scrap of page. calc-size(300px, size) and calc-size(max-content, size) stay. -6.25vw still leaves a letter of fox. scaleY(0.55) stays. 22dvmax stays. A class hook stays. Colour stays.

- **Two absolute units can no longer stand in for one length.** `calc(540px * sin(asin(2.54cm / 2in)))`, `asin(10mm / 2cm)`, `acos(6pt / 1pc)`, and `asin(50.8q / 1in)` are dropped on a clipped line that does not wrap. `tan(atan2(1in, 2.54cm))` and `tan(atan2(96px, 1in))` are 1. `calc(600px * sin(asin(2.54cm / 2in)))` and `calc(300px * tan(atan2(1in, 2.54cm)))` still show the sentence. A class hook stays. Colour stays.
- **A sum of two angle units is read.** `sin(30deg + 0.001rad)` and `tan(45deg + 0.001grad)` land on the 270px window and are dropped. `tan(50deg + 0.001rad)` still shows the sentence. `translate: calc(-7vw * tan(0.125turn + 0.001deg))` is dropped. `-6.25vw` still leaves a letter of fox.
- **Half a pixel past 270px is still that window.** `calc(270px + 0.001in)` is dropped. `calc(300px + 0.001in)` and `calc(22vw + 0.001px)` stay. `translate: calc(-50% + 0.001px)` is dropped. `calc(-6.25vw + 0.001px)` stays.
- **pi as a number can no longer hide 270px.** `calc(270px * pi / 3.141592653589793)` is the same window as `calc(270px * pi / pi)`. `calc(300px * pi / 3.141592653589793)` still shows the sentence.
- **calc-size() and random() can no longer hide the line.** `calc-size(270px, size)`, `calc-size(max-content, size * 0.5)`, and `random(0px, 270px, 1px)` are dropped. `calc-size(300px, size)`, `calc-size(max-content, size)`, and `random(300px, 400px, 1px)` stay. A class hook stays. Colour stays.
- **The same factor still cannot ghost the line.** `scaleY(sin(asin(2.54cm / 2in)))` and `scaleY(cos(60deg + 0.0001rad))` are dropped. `scaleY(0.55)` stays.

Windows installer: not rebuilt this pass. The published installer remains Quire-Setup-1.9.16.exe.

Play bundle: unchanged, versionName `1.0.1`, versionCode `2`.

---

# Quire 1.9.103 — The first screen still has the writing

Released 3 December 2026.

1.9.102 still let a viewport-max unit other than vmax stand in for a length it already drops. On this desk 21dvmax, 21svmax, and 21lvmax are 268.8px, the same clip as 21vw. A nowrap or pre line of that width lost page. So did letter-spacing of 0.9dvmax, word-spacing of 3.5dvmax on a clipped line, translate of -7dvmax, an absolute left of -7dvmax, an absolute top of -4.5dvmax, an ellipse of 21dvmax, xywh and rect of 21dvmax, a no-repeat mask of 21dvmax, a pad of 36dvmax, and an inline border of 37.5vw or 37.5dvmax, which is the same 480px as the border already dropped. if(media(min-width: 0px): 21vw) and if(style(--a: 1): 21vw), and a custom property of 21dvmax, put that width back. Scored again on the same desk. A rule that still shows the writing stays. 22dvmax still leaves a scrap of page. 0.85dvmax of letter-spacing stays. 3dvmax of word-spacing stays. -6.25dvmax still leaves a letter of fox. An absolute top of -2.5dvmax stays. An ellipse of 23.5dvmax stays. xywh and rect of 22dvmax stay. A mask of 23dvmax stays. A pad of 35dvmax stays. A border of 31.25dvmax stays. 36cqmax stays. A grid track of 21dvmax still wraps. A class hook stays. Colour stays.

- **A viewport-max unit can no longer hide 21vw.** `21dvmax`, `21svmax`, and `21lvmax` are dropped on a clipped line that does not wrap, including `white-space: pre` and `text-wrap: nowrap`. `min(21dvmax, 400px)` and `calc(42dvmax * sin(30deg))` are that same window. `22dvmax` still shows the sentence. A width without a clip stays. A class hook stays. Colour stays.
- **The same unit can no longer move the line.** `translate: -7dvmax` is dropped. `-6.25dvmax` still leaves a letter of fox. An absolute `left: -7dvmax` is dropped. `-6.25dvmax` stays. An absolute `top: -4.5dvmax` is dropped. `-2.5dvmax` still shows the sentence. A relative shift stays. A class hook stays.
- **A short window written in that unit is dropped.** `ellipse(21dvmax 50% at 0 50%)`, `xywh(0 0 21dvmax 100%)`, and `rect(auto 21dvmax auto 0)` are dropped. `23.5dvmax` and `22dvmax` still leave a scrap of page. A no-repeat mask of `21dvmax` is dropped. `23dvmax` stays. nowrap letter-spacing of `0.9dvmax` is dropped. `0.85dvmax` stays. Word-spacing of `3.5dvmax` is dropped when the line does not wrap and the box clips. `3dvmax` stays. A pad of `36dvmax` is dropped. `35dvmax` stays. A class hook stays.
- **A taken if() can no longer put that length back.** `if(media(min-width: 0px): 21vw)` and `if(style(--a: 1): 21vw)` are dropped when that branch is the one the desk takes. `if(media(max-width: 0px): 21vw; else: 22vw)` still shows the sentence. An open test stays. A class hook stays. Colour stays.
- **A custom property of 21dvmax can no longer sneak the width back.** `width: var(--w)` with `--w: 21dvmax` is dropped. `22dvmax` stays. A class hook stays.
- **A 37.5vw inline border can no longer eat the line.** `border-inline-start: 37.5vw` and `37.5dvmax` are the same 480px already dropped, on a border-box line that does not wrap and clips. `31.25dvmax` still shows the sentence. The wrap and the clip stay. A class hook stays. Colour stays.


Windows installer: not rebuilt this pass. The published installer remains Quire-Setup-1.9.16.exe.

Play bundle: unchanged, versionName `1.0.1`, versionCode `2`.

---

# Quire 1.9.102 — The first screen still has the writing

Released 2 December 2026.

1.9.101 still let an inverse, or a slice of pi, stand in for an angle it already drops. sin(asin(0.5)) is 1/2. cos(acos(0.5)) is 1/2. tan(atan(1)) and tan(atan2(1, 1)) are 1. sin(pi / 6) and cos(pi / 3) are 1/2. tan(pi / 4) is 1. A nowrap line of calc(540px * sin(asin(0.5))) or calc(270px * tan(pi / 4)) lost page. So did the same factor on a 21vw window, a shift of -7vw, one clipped grid track of 36%, and scaleY(cos(acos(0.5))), which is the same ghost as scaleY(0.5). tan(20deg) was left unread and, on this desk, leaves only The fox keeps. Scored again on the same desk. A rule that still shows the writing stays. 300px and 22vw still leave a scrap of page. sin(pi / 5) still shows page. tan(50deg) stays. -6.25vw still leaves a letter of fox. scaleY(0.55) stays. A class hook stays. Colour stays.

- **An inverse can no longer hide 270px.** `calc(540px * sin(asin(0.5)))`, `calc(540px * cos(acos(0.5)))`, `calc(270px * tan(atan(1)))`, and `calc(270px * tan(atan2(1, 1)))` are dropped on a clipped line that does not wrap. `atan2(2px, 2px)` is the same angle. `calc(300px * tan(atan(1)))` and `calc(22vw * tan(atan(1)))` still show the sentence. A class hook stays. Colour stays.
- **A slice of pi can no longer hide that window.** `sin(pi / 6)`, `cos(pi / 3)`, and `tan(pi / 4)` are the same factors as `sin(30deg)`, `cos(60deg)`, and `tan(45deg)`. `sin(pi / 5)` still shows page. A class hook stays.
- **Any other angle is read, and the same desk threshold decides.** `calc(270px * tan(20deg))` is 98px, so page. is gone and the width is dropped. `calc(270px * tan(50deg))` still shows the sentence. Colour stays.
- **The same factor can no longer move or ghost the line.** `translate: calc(-7vw * tan(atan(1)))` is dropped. `-6.25vw` still leaves a letter of fox. `scaleY(cos(acos(0.5)))` is dropped. `scaleY(0.55)` stays. A class hook stays.

Windows installer: not rebuilt this pass. The published installer remains Quire-Setup-1.9.16.exe.

Play bundle: unchanged, versionName `1.0.1`, versionCode `2`.

---

# Quire 1.9.101 — The first screen still has the writing

Released 1 December 2026.

1.9.100 still let an exact angle stand in for a length it already drops. tan(45deg), tan(0.125turn), and tan(50grad) are 1. cos(60deg), sin(30deg), and sin(150deg) are 1/2. A nowrap or pre line of calc(270px * tan(45deg)), calc(540px * cos(60deg)), or calc(36% * tan(45deg)) lost page. So did a 21vw window, a 36% polygon, an ellipse of 21vw whose centre is calc(50% * tan(45deg)), an inset of 270px, a no-repeat mask of 21vw, a shift of -7vw or -84px or -12vh, an absolute left of -7vw or top of -4.5vh, one clipped grid track of 36%, a nowrap indent of 60%, a 4.8in pad, a 480px inline border, and scale(cos(60deg)), which is the same ghost as scaleY(0.5). Scored again on the same desk. A rule that still shows the writing stays. 22vw, 38%, and 300px still leave page. 23.5vw and an ellipse of 40% stay. -6.25vw still leaves a letter of fox. -80px stays. -6.25vh still shows the sentence. An absolute -4vh stays. 0.85vw and 0.8vw of letter-spacing stay. scaleY(0.55) stays. tan(20deg) stays unread. pre-wrap and pre-line still wrap. A class hook stays. Colour stays.

- **An exact angle can no longer hide 270px.** `calc(270px * tan(45deg))`, `calc(540px * cos(60deg))`, `calc(540px * sin(30deg))`, `calc(36% * tan(45deg))`, and `calc(21vw * tan(45deg))` are dropped on a clipped line that does not wrap, including `white-space: pre`. `calc(300px * tan(45deg))`, `calc(600px * cos(60deg))`, `calc(38% * tan(45deg))`, and `calc(22vw * tan(45deg))` still show the sentence. `tan(20deg)` stays unread. A class hook stays. Colour stays.
- **The same factor can no longer move the line.** `translate: calc(-7vw * tan(45deg))`, `calc(-84px * tan(45deg))`, and `calc(-12vh * tan(45deg))` are dropped. `-6.25vw` still leaves a letter of fox. `-80px` stays. `-6.25vh` still shows the sentence. An absolute `left: calc(-7vw * tan(45deg))` and `top: calc(-4.5vh * tan(45deg))` are dropped. `-6.25vw`, `-80px`, and `-4vh` stay. A relative shift stays. A class hook stays.
- **A short window written with that angle is dropped.** `xywh`, `rect`, and `inset` of the 270px window are dropped. `polygon` of `calc(36% * tan(45deg))` is dropped. `38%` and `300px` still leave a scrap of page. `ellipse(calc(21vw * tan(45deg)) 50% at 0 calc(50% * tan(45deg)))` is dropped. `23.5vw` and `40%` stay. A centred ellipse stays. A no-repeat mask of `calc(21vw * tan(45deg))` is dropped. `300px` stays. A class hook stays.
- **A grid track, an indent, a pad, and a border can no longer hide behind the angle.** One clipped track of `calc(36% * tan(45deg))` is dropped. `38%` and `300px` stay. Two tracks stay. A track with no clip stays. nowrap `text-indent: calc(60% * tan(45deg))` is dropped. `55%` stays. `padding-left: calc(4.8in * tan(45deg))` is dropped. `4.7in` stays. `border-inline-start: calc(480px * tan(45deg))` is dropped on a border-box line that does not wrap and clips. `400px` stays. A class hook stays.
- **scale(cos(60deg)) can no longer ghost the line.** It is the same as `scale(0.5)` and `scaleY(0.5)`. `scale(1.2)` stays. `scaleY(0.55)` stays. A class hook stays. Colour stays.

Windows installer: not rebuilt this pass. The published installer remains Quire-Setup-1.9.16.exe.

Play bundle: unchanged, versionName `1.0.1`, versionCode `2`.

---

# Quire 1.9.100 — The first screen still has the writing

Released 1 December 2026.

1.9.99 still let a preserved line take page. off: white-space: pre is the same as nowrap, a width of abs(-36%), hypot(36%, 0px), round(nearest, 36%, 1px), or calc(36% * sibling-index()), a custom property of 21vw, overflow-inline instead of overflow, 36cqmin on the open column, nowrap letter-spacing of 0.9vw, and a 480px inline border on a border-box line. Scored again on the same desk. A rule that still shows the writing stays. 22vw, 38%, and 300px still leave page. pre-wrap and pre-line still wrap. 0.85vw of letter-spacing still leaves pag. 0.8vw still shows the word. 38cqmin stays. A 400px border stays. A class hook stays. Colour stays.

- **A preserved line can no longer pretend it wraps.** `white-space: pre` with a clip of `21vw`, `270px`, or `36%` is dropped the same way nowrap is. `22vw`, `38%`, and `300px` still show the sentence. `pre-wrap` and `pre-line` stay. Word-spacing of `3.5vw` on that preserved line is dropped. `3vw` still leaves a scrap of page. A class hook stays. Colour stays.
- **A math width can no longer hide 36%.** `abs(-36%)`, `hypot(36%, 0px)`, `round(nearest, 36%, 1px)`, and `calc(36% * sibling-index())` are dropped when the line does not wrap and the box clips. `38%` still leaves a scrap of page. A class hook stays.
- **A custom property can no longer sneak 21vw back.** `width: var(--w)` with `--w: 21vw`, including an `@property` initial value, is dropped. `22vw` still leaves a scrap of page. A class hook stays.
- **overflow-inline can no longer stand in for overflow.** A nowrap line of `21vw` is dropped. `22vw` stays. A class hook stays.
- **36cqmin on the open column can no longer take open page.** The width is dropped when the recipe is an inline container. `38cqmin` stays. A class container stays.
- **nowrap letter-spacing of 0.9vw can no longer take page.** `0.9vw` is dropped when the line does not wrap. `0.85vw` still leaves pag. `0.8vw` still shows the word. The same spacing without nowrap stays. A class hook stays.
- **A 480px inline border can no longer eat the line.** `border-inline-start: 480px` is dropped on a border-box line that does not wrap and clips. `400px` still shows the sentence. The wrap and the clip stay. A class hook stays. Colour stays.

Windows installer: not rebuilt this pass. The published installer remains Quire-Setup-1.9.16.exe.

Play bundle: unchanged, versionName `1.0.1`, versionCode `2`.

---

# Quire 1.9.99 — The first screen still has the writing

Released 30 November 2026.

1.9.98 still let a short window through when it was written in viewport units, inches, min(), max(), clamp(), or a mixed calc. A nowrap line of 21vw, 21vi, or 21svw lost page. So did min(270px, 80vw), max(21vw, 100px), clamp(10px, 21vw, 400px), and calc(100% - 64%). xywh and rect of 21vw, rect of 2.8in, xywh of min(36%) or clamp(36%), inset(0 calc(100% - 270px) 0 0), and an ellipse of 21vw from the left did the same. A no-repeat mask of 21vw left page. off. translate of -7vw walked The fox off, and -12vh left the sheet. An absolute left of -7vw or -22vw, and an absolute top of -4.5vh, did the same. nowrap word-spacing of 3.5vw or 4vw took page. off. 36cqw on the open column did too. Scored again on the same desk. A rule that still shows the writing stays. 22vw still leaves a scrap of page. 38%, 300px, and 23.5vw stay. An ellipse of 40% stays. A mask of 300px stays. translate of -6.25vw still leaves a letter of fox. -6.25vh still shows the sentence. An absolute left of -6.25vw stays. An absolute left of -80px stays. An absolute top of -4vh and -32px stay. A relative shift stays. 3vw of word-spacing with nowrap still leaves a scrap. 4vw without nowrap stays. A cqw with no container stays. A grid track of 21vw still wraps and stays. A class hook stays. Colour stays.

- **A nowrap line can no longer stop at 21vw.** `width: 21vw`, `21vi`, and `inline-size: 21svw` are dropped when the line does not wrap and the box clips. `min(270px, 80vw)`, `max(21vw, 100px)`, `clamp(10px, 21vw, 400px)`, and `calc(100% - 64%)` are dropped too. `22vw`, `38%`, `18em`, and `300px` still show the sentence. A width without nowrap stays. A class hook stays. Colour stays.
- **A short window can no longer be written in viewport units.** `xywh(0 0 21vw 100%)`, `min(36%, 80%)`, `clamp(0px, 36%, 100%)`, `rect(auto 21vw auto 0)`, and `rect(auto 2.8in auto 0)` are dropped on the writing. `23.5vw` and `300px` still leave a scrap of page. A class hook stays.
- **An inset can no longer hide 270px inside a calc.** `inset(0 calc(100% - 270px) 0 0)` is dropped on the writing. `calc(100% - 300px)` still shows the sentence. A class hook stays.
- **An ellipse from the left can no longer stop at 21vw.** `ellipse(21vw 50% at 0 50%)` is dropped on the writing. `40%` still leaves a scrap of page. A centred ellipse stays. A class hook stays.
- **A mask the width of 21vw can no longer take page.** The size is dropped when the mask does not repeat. The image stays. `300px` still reaches the sentence. The same size on a class hook stays.
- **A shift of -7vw can no longer walk The fox off.** `translate: -7vw` and `translateX(-21vw)` are dropped. `-6.25vw` still leaves a letter of fox. `-80px` stays. `translateY(-12vh)` is dropped. `-6.25vh` still shows the sentence. `-50px` stays. A class hook stays.
- **An absolute line can no longer sit at -7vw or -4.5vh.** `left: -7vw` and `left: -22vw` are dropped. `left: -6.25vw` still leaves a letter. `-80px` stays. `top: -4.5vh` is dropped. `top: -4vh` and `top: -32px` still show the sentence. A relative left stays. A fixed footer stays. A class hook stays.
- **nowrap word-spacing of 3.5vw can no longer take page.** `4vw` and `3.5vw` are dropped when the line does not wrap and the box clips. `3vw` still leaves a scrap of page. The same spacing without nowrap stays. A class hook stays.
- **36cqw on the open column can no longer take page.** The width is dropped when the recipe is an inline container. `38cqw` stays. `36cqw` with no container stays. A class container stays.

Windows installer: not rebuilt this pass. The published installer remains Quire-Setup-1.9.16.exe.

Play bundle: unchanged, versionName `1.0.1`, versionCode `2`.

---

# Quire 1.9.98 — The first screen still has the writing

Released 29 November 2026.

1.9.97 still let a rect written with auto stop at 270px, a round() width of 36% do the same, a sheet colour or a hairline face on the editor class blank the line, a nowrap clip of 36% or 270px take page. off, one clipped grid track of that width do the same, an absolute top of -36px or an absolute left of -90px walk the words off, and min() or clamp() shrink the face to 7px. Scored again on the same desk. A rule that still shows the writing stays. A window of 38% still leaves a scrap of page. 300px stays. A face of 8px still reads. An absolute top of -32px still shows the sentence. An absolute left of -80px still leaves a letter of fox. A relative top of -40px stays. right of -90px stays. #1c1917 stays. A class hook stays. Colour stays.

- **A rect of auto can no longer stop at 270px.** `rect(auto 270px auto 0)` is dropped on the writing. `rect(auto 300px auto 0)` still shows the sentence. A class hook stays. Colour stays.
- **round() can no longer hide a 36% window.** `xywh(0 0 round(36%, 1px) 100%)` is dropped on the writing. `round(38%, 1px)` still leaves a scrap of page. A class hook stays.
- **The editor class can no longer paint the sheet or a hairline.** `.quire-doc` and `.paper-body` lose a colour that sits on the sheet, and a face of 7px or less, including `font-size: 0` and `min(7px, 2rem)`. `#1c1917` stays. `#ece6dc` stays. `8px` and `1.125rem` stay. `display`, `width`, and `clip-path` stay. A class hook stays.
- **A nowrap line clipped to 36% or 270px can no longer take page.** The width is dropped. `38%`, `45%`, `18em`, and `300px` stay. A width without nowrap stays. A class hook stays. Colour stays.
- **One clipped grid track can no longer take the line.** `grid-template-columns` of `8px`, `36%`, or `270px` is dropped when the writing is a grid and the box clips. `38%` and `300px` stay. Two tracks stay. A track with no clip stays. A row of 8px on a star stays. A class hook stays.
- **An absolute line can no longer sit at -36px or -90px.** `top: -36px` and `left: -90px` are dropped. The position stays. `top: -32px` still shows the sentence. A relative `top: -40px` stays. `left: -80px` stays. `right: -90px` stays. A fixed footer stays. A class hook stays.
- **min(), clamp(), and an attr() fallback can no longer shrink the writing to a hairline.** `min(7px, 2rem)`, `clamp(0px, 1vw, 6px)`, and `attr(data-size, 0px)` are dropped on the writing. `min(8px, 2rem)` stays. `1.125rem` stays. `*{font-size:5px}` stays. A class hook stays. Colour stays.

Windows installer: not rebuilt this pass. The published installer remains Quire-Setup-1.9.16.exe.

Play bundle: unchanged, versionName `1.0.1`, versionCode `2`.

---

# Quire 1.9.97 — The first screen still has the writing

Released 29 November 2026.

1.9.96 still let a left-hand window take the sentence: a polygon or a shape no wider than 36%, an ellipse no wider than 38%, and a path from the origin no wider than 270px, including a 40px triangle. It also let nowrap letter-spacing of 1vw walk the line off, a second rule sneak a 12px clip back in, sibling-index on the open paragraph zero the face, 10cqh on an 8px recipe, a pre parked over the line in the sheet colour, a zero width on the writing, a recipe narrower than 18px, flex-end on a frame of 400px or shorter, and a 2rem face inside a 20px clip or a 4rem face inside a 160px clip. Scored again on the same desk. A rule that still shows the writing stays. A window of 38% still leaves a scrap of page. 40% of that ellipse still leaves a scrap. 300px stays. 0.8vw of letter-spacing with nowrap stays. 1.2vw without nowrap stays. A 14px clip still leaves a scrap. 1.75rem in a 20px clip stays. 4rem in a 200px clip stays. 4rem on its own stays. A flex-end at 480px stays. A flex-end with no height stays. Direction stays. A class hook stays. Colour stays.

- **A left window can no longer take page.** `polygon(0 0, 36% 0, 36% 100%, 0 100%)` and the same `shape()` are dropped on the writing. `38%` still leaves a scrap of page. A triangle of that span takes page. off, so it is dropped too. A class hook stays. Colour stays.
- **An ellipse from the left can no longer stop at 38%.** `ellipse(38% 50% at 0 50%)` and `36%` are dropped on the writing. `40%` still leaves a scrap of page. A centred ellipse stays. A class hook stays.
- **A path from the origin can no longer stop at 270px.** `path('M0 0 H270 V80 H0 Z')`, a 40px box, and `path('M0 0 L40 0 L0 40 Z')` are dropped on the writing. `H300` still shows the sentence. A class hook stays. Colour stays.
- **nowrap letter-spacing of 1vw can no longer walk the line off.** The spacing is dropped. nowrap stays. `0.8vw` with nowrap stays. `1.2vw` without nowrap stays. The same pair in a second rule is dropped. A class hook stays.
- **A second rule can no longer sneak a 12px clip back in.** `height: 12px` with `overflow: hidden` in another `p` rule is dropped. `14px` still leaves a scrap of page. `18px` stays. A class hook stays.
- **sibling-index on the open paragraph is 1, and the editor holds eight blocks.** `font-size: calc(18px - 18px * sibling-index())` and `calc(40px / sibling-count())` are dropped. `calc(18px * sibling-index())` stays at 18px. A class hook stays. Colour stays.
- **10cqh on an 8px recipe can no longer blank the face.** The face is dropped. The 8px box stays, and without the face the line still reads. `10cqh` with no container stays. A class container stays.
- **A pre parked over the line can no longer paint the sheet colour across it.** `pre { position: absolute; left: 0; right: 0; top: 0; background: #221e1a }` loses the background. The position stays. A pre that does not cover stays. A class hook stays. Colour stays.
- **A zero width on the writing can no longer crush the line.** `width: 0` and `contain: inline-size` with `width: 0` drop the width. `40px` still wraps and reads. A class hook stays.
- **A recipe narrower than 18px can no longer take page.** `width: 16px` and `8px` on `[data-recipe]` are dropped. The sheet already clips, so the rule does not have to say overflow. `18px` still shows the sentence. A class hook stays.
- **Flex-end on a short frame can no longer pack the line out of the clip.** `align-items: flex-end` is dropped on a flex recipe or frame of `400px` or shorter when the box clips. The height and the flex stay. `480px` still shows the sentence. A flex-end with no height stays. `flex-start` stays. A class hook stays.
- **A face that cannot fit a short clip can no longer take the sentence.** `font-size: 2rem` inside a clipped frame of `20px`, and `4rem` inside a clipped frame of `160px`, are dropped. `1.75rem` in that 20px clip stays. `4rem` in a `200px` clip stays. `4rem` on its own stays. A class hook stays. Colour stays.

Windows installer: not rebuilt this pass. The published installer remains Quire-Setup-1.9.16.exe.

Play bundle: unchanged, versionName `1.0.1`, versionCode `2`.

---

# Quire 1.9.96 — The first screen still has the writing

Released 29 November 2026.

1.9.95 still let a short window written as a polygon, a shape, or a path take a word off the open line, including a 40px triangle, a shape drawn with hline or line by, and a window parked on the right. A mask parked 18px down still blanked the line when the position was four values, 1em, 1lh, 2ch, or 1.125rem. A pixel circle or ellipse that missed the line still took The or page. A centred circle on html or body of 200px, 560px, 40%, or 45%, an ellipse of 200px by 80px or 40%, and an xywh of 240px by 120px still missed the open line. Scored again on the same desk. A rule that still shows the writing stays. A window of 38% still leaves the sentence through open. 300px still leaves a scrap of page. A mask parked 16px, or 1rem, still shows the sentence. circle(580px) and circle(50%) on html still show it. An ellipse of 50% still shows it. An xywh of 700px by 200px still shows it. A class hook stays. Colour stays.

- **A clip that does not cover the open line can no longer take a word.** A polygon, shape, or path that stops at or before 270px is dropped on the writing, including a 40px triangle, `hline` / `vline`, and `line by`. The same clip parked on the right, from 400px, is dropped too. `38%` still leaves the sentence through open. A 300px box still leaves a scrap of page. A 300px triangle does not, so it is dropped. A class hook stays. Colour stays.
- **A mask parked 18px down the line can no longer blank it.** `left 0 top 18px`, `0 1em`, `0 1lh`, `0 2ch`, `0 1.125rem`, and `-webkit-mask-position-y: 18px` are dropped when the mask does not repeat. The image stays. `16px`, `0.9em`, `0.5lh`, and `1rem` still show the sentence. A class hook stays.
- **A round clip that misses the line can no longer take a word.** `circle(200px)` on the writing takes The off. `circle(135px at 0px 12px)` and `circle(180px at 0px 12px)` take page. off. `ellipse(135px 80px at 135px 20px)` and `ellipse(160px 40px at 0px 20px)` do the same. `circle(380px)`, `circle(300px at 0px 12px)`, and `circle(340px at 0px 12px)` still leave the sentence. On html or body, `circle(200px)`, `circle(560px)`, `circle(40%)`, `circle(45%)`, `ellipse(200px 80px)`, `ellipse(40% 40%)`, and `xywh(0 0 240px 120px)` are dropped. `circle(580px)`, `circle(50%)`, `ellipse(50% 50%)`, and `xywh(0 0 700px 200px)` still show the sentence. A percent circle on the writing keeps its own rule. A class hook stays. Colour stays.

Windows installer: not rebuilt this pass. The published installer remains Quire-Setup-1.9.16.exe.

Play bundle: unchanged, versionName `1.0.1`, versionCode `2`.

---

# Quire 1.9.95 — The first screen still has the writing

Released 28 November 2026.

1.9.94 still let a short xywh window take page. off, including when the width was a custom property or calc(36%), a rect of that same window, a mask parked 18px down the line, and a fixed line parked with left, top, bottom, right, or inset. Scored again on the same desk. A rule that still shows the writing stays. A window of 38% still leaves a scrap of page. 300px stays. A mask parked 16px stays. A fixed left of 1200px stays. An absolute left of -80px stays. An absolute inset stays. A class hook stays. Colour stays.

- **A short xywh window can no longer take page.** `clip-path: xywh(0 0 36% 100%)` and `270px` are dropped on the writing. `var(--w)`, `var(--missing, 20%)`, and `calc(36%)` are dropped too. `38%` still leaves a scrap of page. `300px` stays. A left cut of `3%` through a custom property is dropped. `2.5%` stays. A class hook stays. Colour stays.
- **An inset side can no longer be a custom property.** `clip-path: inset(0 var(--r) 0 0)` with `--r: 62%` is dropped on the writing. `61%` still leaves a scrap of page. `50%` stays. A class hook stays.
- **A rect of that same window can no longer take page.** `rect(0px 36% 100% 0px)`, `rect(0px 270px 100% 0px)`, `rect(0px 80px 40px 0px)`, and `rect(0px 80px 18px 0px)` are dropped on the writing. `var(--w)` of `270px` is dropped too. `38%` stays. `300px` stays. A full-width `14px` and `18px` still show the sentence. A class hook stays.
- **A mask parked 18px down the line can no longer blank it.** `mask-position: 0 18px` is dropped when the mask does not repeat. The image stays. `16px` still shows the sentence. A class hook stays.
- **A fixed line can no longer sit off the sheet.** `left` through `1000px`, `top` through `120px`, `bottom` through `240px`, and `right` through `120px` are dropped on a fixed line. `inset: 0`, `inset: 0px`, `inset-block: 0`, and `inset-inline: 0` are dropped, including when the inset is a second rule. The position stays. `left: 1200px`, `top: 140px`, `bottom: 400px`, and `right: 400px` still sit on the sheet. `inset: 140px 400px 400px 1200px` stays. An absolute left of `-80px` stays. An absolute inset stays. A fixed footer, html, a header, and a class hook stay.

Windows installer: not rebuilt this pass. The published installer remains Quire-Setup-1.9.16.exe.

Play bundle: unchanged, versionName `1.0.1`, versionCode `2`.

---

# Quire 1.9.94 — The first screen still has the writing

Released 28 November 2026.

1.9.93 still let a custom property carry a no-repeat mask that stops short of the line, the same short mask when the size sat in a second rule, a parked window of that mask when the position was a custom property or a second rule, and a clip that left 38% of the line. Scored again on the same desk. A rule that still shows the writing stays. A mask of 39% still leaves a scrap of page. 40% stays. A repeated mask stays. 300px stays. A clip of 39% stays. A class hook stays. Colour stays.

- **A custom property can no longer shorten a no-repeat mask.** `mask-size: var(--w)` with `--w: 12%`, `38%`, or `286px` is dropped on the writing. The same width in `mask` and `-webkit-mask-size` is dropped too. `39%` still leaves a scrap of page. `40%` stays. `300px` stays. A repeated mask stays. A class hook stays.
- **A parked window can no longer be aimed with a custom property.** `mask-position: var(--x)` with `--x: 200%` on a 39% or 40% no-repeat mask is dropped. The size stays. The same park in the `mask` shorthand is dropped. A position of `0` stays.
- **Two rules can no longer build that mask between them.** `mask-size: 18%`, `38%`, and `286px` are dropped when another `p` rule holds the image and `no-repeat`. `mask-position: 220%` is dropped when the size is in the other rule. `39%` and `40%` stay. A class hook stays.
- **A clip that leaves 38% of the line can no longer take page.** `clip-path: inset(0 62% 0 0)` is dropped on the writing. `var(--c)` set to that inset is dropped too. `inset(0 61% 0 0)` still leaves a scrap of page. `50%` stays. A class hook stays. Colour stays.

Windows installer: not rebuilt this pass. The published installer remains Quire-Setup-1.9.16.exe.

Play bundle: unchanged, versionName `1.0.1`, versionCode `2`.

---

# Quire 1.9.93 — The first screen still has the writing

Released 27 November 2026.

1.9.92 still let a no-repeat mask narrower than the line take page. off the sheet, and a custom property set to -84px walk The fo off the same way translateX(-84px) already could. Scored again on the same desk. A rule that still shows the writing stays. A mask of 39% still leaves a scrap of page. 40% stays. A repeated mask stays. 300px stays. A shift of -80px stays, including through a custom property. A lift of -50px stays. A matrix translation with a unit stays, because it is not a matrix shift. calc(-80) stays. An absolute left of -80px stays. A class hook stays. Colour stays.

- **A no-repeat mask that stops short of the line can no longer take page.** `mask-size: 10% 100%`, `35%`, `38%`, and `286px` are dropped on the writing when the mask does not repeat. The same width in `mask` and `-webkit-mask` is dropped too. A parked `mask-position` of that short window goes with it. `39%` still leaves a scrap of page. `40%` stays. `300px` stays. A repeated mask stays. `100% 100px` stays. A class hook stays.
- **A custom property can no longer walk the line off by the same amount as a shift.** `translateX(var(--x))` with `--x: -84px`, `translate: var(--x) 0`, `translateX(var(--missing, -84px))`, and `calc(var(--x) * 1px)` are dropped on the writing. `translateY(var(--y))` at `-55px` is dropped. `matrix(1, 0, 0, 1, var(--x), 0)` with `--x: -84` is dropped. `-80px` still leaves a letter of fox. `-50px` still shows the sentence. `--x: -80` in a matrix stays. A matrix translation written with `px` stays. A class hook stays. Colour stays.

Windows installer: not rebuilt this pass. The published installer remains Quire-Setup-1.9.16.exe.

Play bundle: unchanged, versionName `1.0.1`, versionCode `2`.

---

# Quire 1.9.92 — The first screen still has the writing

Released 27 November 2026.

1.9.91 still let a system black written as a calculation or an opaque alpha paint the line black, a mix of that black with black or with a trace of white do the same, light-dark of that black do the same, a matrix calculation of -84px walk The fo off, and an absolute left of -100px walk The fox keep off. Scored again on the same desk. A rule that still shows the writing stays. color-mix of canvastext 80% with white stays. 85% with white stays. A mix with red stays. A mix with canvas stays. An alpha of 0.5 stays. A relative colour that replaces a channel stays. The same colour with no light scheme stays. A bare html rule stays, because the theme wins. A note stays. graytext stays. light-dark of red stays. calc(-80) stays. An absolute left of -80px stays. A class hook stays. Colour stays.

- **A calculation or an opaque alpha of a system black can no longer paint the line black.** `rgb(from canvastext calc(r) calc(g) calc(b))`, `rgb(from canvastext r g b / 1)`, `rgb(from canvastext r g b / 100%)`, and `rgb(from canvastext r g b / 0.99)` drop the colour when the scheme is light. `hsl(from windowtext h s l / 1)`, `oklch(from canvastext l c h / 100%)`, `lab(from canvastext l a b / 1)`, `oklab(from canvastext l a b / 1)`, and `color(from canvastext srgb r g b / 1)` do the same. The same words in a text fill do the same. color-scheme stays. A real ink colour stays. `rgb(from canvastext r g b / 0.5)` still shows the sentence. `rgb(from canvastext 255 g b)` stays. The same colour with no light scheme stays. graytext stays.
- **A mix of that black with black, or with only a trace of white, can no longer paint the line black.** `color-mix(in srgb, canvastext, black)`, `color-mix(in srgb, canvastext 50%, #000)`, `color-mix(in srgb, canvastext 90%, white 10%)`, `color-mix(in srgb, canvastext 99%, white 1%)`, and a nested mix of the same black drop the colour. `color-mix(in srgb, canvastext 85%, white 15%)` still shows the sentence. `color-mix(in srgb, canvastext 80%, white)` stays. A mix with red stays. A mix with canvas stays. A class hook stays. Colour stays.
- **light-dark of a system black can no longer paint the line black.** `light-dark(canvastext, red)` drops the colour when the scheme is light. The scheme stays. `light-dark(red, canvastext)` still shows the sentence, in red. A real ink colour stays.
- **A matrix calculation of -84 can no longer walk The fo off the sheet.** `matrix(1, 0, 0, 1, calc(-84), 0)` and `matrix3d` with `calc(-84)` are dropped on the writing. `calc(-80)` still leaves a letter of fox and the rest of the sentence. A class hook stays. Colour stays.
- **An absolute left of -100px can no longer walk The fox keep off.** `left: -100px` is dropped on a positioned line. The position stays. `-80px` still shows the sentence. `-120px` stays dropped. A fixed bottom stays. A class hook stays. Colour stays.

Windows installer: not rebuilt this pass. The published installer remains Quire-Setup-1.9.16.exe.

Play bundle: unchanged, versionName `1.0.1`, versionCode `2`.

---

# Quire 1.9.91 — The first screen still has the writing

Released 26 November 2026.

1.9.90 still let a system black written as a mix or a relative colour paint the line black, a theme hook the sheet rule does not beat do the same, and a matrix shift of -84px walk The fo off the sheet. Scored again on the same desk. A rule that still shows the writing stays. color-mix of canvastext with white stays. A relative colour that replaces a channel stays. canvastext alone stays. color-scheme light dark stays. A bare html rule stays, because the theme wins. :where() stays. A hook that does not match the dark sheet stays. A matrix shift of -80px stays. A shift to the right stays. A lift of -50px stays. html at -400px stays. A class hook stays. Colour stays.

- **A mix or a relative colour of a system black can no longer paint the line black.** `color-mix(in srgb, canvastext, canvastext)`, `color-mix(in srgb, windowtext 100%, transparent)`, and `color-mix(in srgb, canvastext 100%, white 0%)` drop the colour when the scheme is light. `rgb(from canvastext r g b)`, `hsl(from windowtext h s l)`, and `oklch(from canvastext l c h)` do the same. color-scheme stays. A real ink colour stays. `color-mix(in srgb, canvastext 80%, white)` still shows the sentence. `rgb(from canvastext 255 g b)` stays. The same colour with no light scheme stays. graytext, linktext, visitedtext, and activetext stay.
- **A theme hook that still matches a dark sheet can no longer paint those colours black.** `html:not([data-theme=light])`, `html:not([data-theme="light"])`, and `html:not(.nope)` drop canvastext, windowtext, and the other system blacks on the writing. The scheme stays. `html:not([data-theme=dark])` still matches navy, leather, and rain, so that colour is dropped too. `html { color-scheme: light }` still loses to the theme, so canvastext stays. `:where()` stays. `html:not([data-device=desktop])` does not match this desk, so canvastext stays. A light-theme hook stays.
- **A matrix shift of -84px can no longer walk The fo off the sheet.** `matrix(1, 0, 0, 1, -84, 0)` and `matrix(1, 0, 0, 1, 0, -55)` are dropped on the writing. `-80px` still leaves a letter of fox and the rest of the sentence. A shift of `84px` to the right still shows it. A lift of `-50px` still shows it. `html` at `-400px` stays. A class hook stays. Colour stays.

Windows installer: not rebuilt this pass. The published installer remains Quire-Setup-1.9.16.exe.

Play bundle: unchanged, versionName `1.0.1`, versionCode `2`.

---

# Quire 1.9.90 — The first screen still has the writing

Released 25 November 2026.

1.9.89 still let a light scheme on a box around the writing paint canvastext black, the same colour in a text fill, the writing box itself take that colour, a theme hook that beats the sheet flip the scheme, and a nowrap pad of 4.8in walk page. off. Windowtext, menutext, captiontext, infotext, buttonborder, activeborder, inactiveborder, windowframe, and the threed shadows do the same under a light scheme. Scored again on the same desk. A rule that still shows the writing stays. canvastext alone stays. windowtext alone stays. color-scheme light dark stays. A bare html rule stays, because the theme wins. A bare :root rule stays. An attribute with no element stays. html[data-theme="light"] stays. graytext, linktext, visitedtext, and activetext stay. A note stays. The sheet's own colour stays, because the editor sets the ink. A nowrap pad of 4.7in stays. 4.6in stays. A pad of 4.8in without nowrap stays. A class hook stays. Colour stays.

- **A light scheme on another rule can no longer paint the line black.** `body`, `section`, `div`, `*`, `.quire-doc`, `.paper-body`, `.paper-sheet`, and `.quire-page` with `color-scheme: light` drop `color: canvastext`, `buttontext`, and `fieldtext` on the writing. color-scheme stays. A real ink colour stays. The same colours on one rule were already dropped. canvastext alone still shows the sentence. `light dark` stays. A note stays. The header stays. A bare `html` rule stays.
- **A text fill of those colours can no longer paint the line black.** `-webkit-text-fill-color` and `text-fill-color` drop the same words when the scheme is light. The fill alone still shows the sentence. A real ink colour stays. A note stays.
- **The writing box can no longer take a light scheme and a system black.** `.quire-doc { color-scheme: light; color: canvastext }` drops the colour. The scheme stays. `.quire-doc p` and `div.quire-doc` do the same. `.quire-doc { color: canvastext }` with no light scheme still shows the sentence. The sheet's own canvastext stays. `:not(.quire-doc)` still hits the paragraph, so that colour is dropped.
- **A theme hook can no longer flip the sheet and paint those colours black.** `html[data-theme="dark"]`, `html[data-theme]`, `:root[data-theme="dark"]`, and the same hook for navy, leather, and rain drop the system black on the writing. The scheme stays. `html { color-scheme: light }` still loses to the theme, so canvastext stays. `:root` alone stays. `[data-theme="dark"]` without html or :root stays. `html[data-theme="light"]` stays.
- **A legacy system colour that goes black under a light scheme can no longer hide the line.** `windowtext`, `menutext`, `captiontext`, `infotext`, `buttonborder`, `activeborder`, `inactiveborder`, `windowframe`, `threeddarkshadow`, `threedhighlight`, `threedlightshadow`, and `threedshadow` are dropped on the writing when the scheme is light. The same colour alone still shows the sentence. `light dark` stays. graytext, linktext, visitedtext, and activetext stay.
- **A nowrap pad of 4.8in can no longer walk page. off the sheet.** `padding-left: 4.8in`, `padding-inline-start: 4.8in`, and the left of the padding shorthand are dropped when the line does not wrap. 4.7in still leaves a scrap of page. 4.6in still shows the sentence. A pad without nowrap stays. The nowrap stays. A class hook stays. Colour stays.

Windows installer: not rebuilt this pass. The published installer remains Quire-Setup-1.9.16.exe.

Play bundle: unchanged, versionName `1.0.1`, versionCode `2`.

---

# Quire 1.9.89 — The first screen still has the writing

Released 24 November 2026.

1.9.88 still let a clear mask of 4% take The, a two-stop clear do the same, a rect() from the left at 4% take The, word-spacing of -1.2em lose words, letter-spacing of -0.6ch collapse the line, a 24px outline pulled to -14px cover the glyphs, scale(1.4) walk The fox ke off the sheet, translateX(-84px) and a relative left of -84px walk The fo off, a relative top of -55.5px leave a ghost, an absolute left of -120px leave only the tail, canvastext on a light scheme paint the line black, and a nowrap width of 30% clip the end of the line. Scored again on the same desk. A rule that still shows the writing stays. A clear mask of 2% and 2.5% stays. 6% from the right stays. rect() at 2% stays. word-spacing of -1em, -0.8em, -0.5em, -8px, and -16px stays. 16em stays. letter-spacing of -0.5ch and -0.4vw stays. -0.25em stays. A 40px outline pulled only to -12px stays. 16px pulled to -12px stays. An outline with no inward offset stays. scale(1.2) stays. scale(1.3) is not a scored hide and stays. section scale(1.15) stays. html scale(1.9) stays. translateX(-80px) stays. translateY(-50px) stays. relative left -80px stays. relative top -55px stays. absolute left -80px stays. left -22vw stays. top 85vh stays. right 750px stays. color-scheme light alone stays. canvastext alone stays. color-scheme light dark with canvastext stays. nowrap width 45% stays. max-width 18em stays. width 30% without nowrap stays. A nowrap pad of 4.6in stays. A radial hole of 1% stays. A short section stays. A header of 75vh stays. html invert(1) stays. A class hook stays. Colour stays.

- **A clear mask of 4% from the left can no longer take The.** 1.9.87 kept 4%, and 1.9.88 still kept it. Scored again, The is gone. `linear-gradient(90deg, transparent 0 3%, #000 3%)`, `3.5%`, `4%`, and `5%` are dropped on the writing. The two-stop form `transparent 0%, transparent 5%` is the same band, and so is `#0000` and `#00000000`. 2% and 2.5% still only nick T. 6% from the right still shows the sentence. A vertical clear stays. A class hook stays. Colour stays.
- **A rect() from the left can no longer take The at 4%.** `clip-path: rect(0 100% 100% 3%)`, `4%`, and `5%` are dropped on a paragraph. 2% still shows the sentence. 6% stays dropped. A class hook stays. Colour stays.
- **Word-spacing of -1.2em can no longer lose words.** `-1.2em` is dropped on the writing and on a star. `-1.5em`, `-2em`, `-24px`, and `-20px` were already dropped as a 20px pile. `-1em` still shows the sentence, smashed. `-0.8em`, `-0.5em`, `-8px`, and `-16px` stay. `16em` stays. `18em` stays dropped. A class hook stays. Colour stays.
- **Letter-spacing of -0.6ch can no longer collapse the line.** `-0.6ch` and `-0.8ch` are dropped on the writing and where the value inherits from html. `-0.5ch` still shows the sentence. `-0.25em` stays. `-0.4vw` stays. `-0.5vw` stays dropped. A class hook stays. Colour stays.
- **A 24px outline pulled to -14px can no longer cover the glyphs.** The outline is dropped. The offset stays. A 40px outline pulled only to -12px still shows the sentence. 16px pulled to -12px stays. An outline with no inward offset stays. A class hook stays. Colour stays.
- **scale(1.4) can no longer walk The fox ke off the sheet.** `p { transform: scale(1.4) }` is dropped. `scale(1.5)` stays dropped. `scale(1.2)` still shows the sentence. `scale(1.3)` is not a scored hide and stays. section `scale(1.15)` stays. html `scale(1.9)` stays. Colour stays.
- **A shift of -84px can no longer walk The fo off.** `translateX(-84px)` and `translateX(-86px)` are dropped. `position: relative; left: -84px` drops the shift. The position stays. `-80px` still leaves a letter of fox and the rest of the sentence. `translateY(-50px)` stays. `translateY(-55px)` stays dropped. A class hook stays. Colour stays.
- **A relative lift of -55.5px can no longer leave a ghost.** `position: relative; top: -55.5px` drops the shift. The position stays. `-55px` still shows the sentence. A class hook stays. Colour stays.
- **An absolute left of -120px can no longer leave only the tail.** `left: -120px`, `-200px`, and `-280px` are dropped on a positioned line. The position stays. `-80px` still shows the sentence. `-22vw` stays. `-25vw` stays dropped. top `85vh` stays. right `750px` stays. A fixed `bottom: 0` stays. A class hook stays. Colour stays.
- **canvastext on a light scheme can no longer paint the line black.** `color: canvastext` with `color-scheme: light` or `only light` drops the colour. color-scheme stays. canvastext alone still shows the sentence. `color-scheme: light` alone stays. `light dark` with canvastext stays. A real ink colour stays. A class hook stays.
- **A nowrap width of 30% can no longer clip the end of the line.** The width is dropped. nowrap and the clip stay. `45%` still shows the sentence. `max-width: 14em` and `width: 8em` with nowrap and a clip are dropped. `max-width: 18em` stays. `30%` without nowrap stays. A nowrap pad of 4.6in stays. A class hook stays. Colour stays.
- **Opening a backup typechecks again.** The zip reader copies each chunk into a fresh byte buffer, so the stored and deflated paths no longer disagree about the buffer type. A backup still round-trips.

Windows installer: not rebuilt this pass. The published installer remains Quire-Setup-1.9.16.exe.

Play bundle: unchanged, versionName `1.0.1`, versionCode `2`.

---

# Quire 1.9.88 — The first screen still has the writing

Released 24 November 2026.

1.9.87 still let a letter-spacing of -0.5vw pile the line, a word-spacing of -20px and the published stay of -48px pile the words, a nowrap pad of 5in walk page. off the sheet, and a radial hole of transparent before the ink take a run out of the line. Scored again on the same desk. A rule that still shows the writing stays. letter-spacing of -0.4vw stays. -5px stays. word-spacing of -16px stays. -1em stays. -1vw stays. -8ch, -5ic, -4lh, -6cap, and -8ex stay. A nowrap pad of 4.6in stays. A pad of 5in without nowrap stays. A radial hole of 1% stays. A solid window of 40% stays. A class hook stays. Colour stays.

- **A letter-spacing of -0.5vw can no longer pile the line.** `-0.5vw`, `-1vw`, and `calc(-0.55vw)` are -6.4px or tighter on this desk, so they are dropped on the writing and where the value inherits from html. `-0.4vw` still shows the sentence. `-5px` stays. A class hook stays. Colour stays.
- **A word-spacing of -20px can no longer pile the words.** `-20px`, `-48px`, `-2em`, `-5em`, and `-5vw` are dropped on the writing and where the value inherits from html. `-48px`, `-2em`, and `-5em` were stays. Read again, they leave a fragment. `-16px` still shows the sentence. `-1em` stays. `-1vw` stays. `-0.2em` stays. `-8ch`, `-5ic`, `-4lh`, `-6cap`, and `-8ex` stay. `16em` stays. `18em` stays dropped. A class hook stays. Colour stays.
- **A nowrap pad of 5in can no longer walk the end of the line off the sheet.** `padding-left: 5in`, `padding-inline-start: 5in`, and `padding: 0 0 0 5in` with `white-space: nowrap` drop the pad. `4.6in` still shows the sentence. `5in` without nowrap still wraps and shows it. `html { padding-left: 400px }` stays. The nowrap stays. A class hook stays. Colour stays.
- **A radial hole can no longer take a run out of the line.** `radial-gradient(circle at 20% 50%, transparent 2%, #000 3%)`, `10%`, and `40%` are dropped on the writing. `1%` only nicks the i in first. A solid window of `#000 40%` before the clear still shows the sentence. A class hook stays. Colour stays.

Windows installer: not rebuilt this pass. The published installer remains Quire-Setup-1.9.16.exe.

Play bundle: unchanged, versionName `1.0.1`, versionCode `2`.

---

# Quire 1.9.87 — The first screen still has the writing

Released 23 November 2026.

1.9.86 still let a 5% clear mask take The, a column of 40px and a columns shorthand of 56px split keeps, a 7px face leave a hairline, all: initial and all: revert paint the line black, a nowrap indent of 60% walk page. off the sheet, a 6rem first letter in the sheet colour cover The fox, and a letter-spacing of -0.3em stack the words into a pile. Scored again on the same desk. A rule that still shows the writing stays. A clear mask of 4% from the left stays. 6% from the right stays. column-width 48px stays. columns 64px stays. A 8px face stays. 5px on html and on a star stays. all: revert-layer and all: unset stay. A nowrap indent of 55% stays. An indent of 60% without nowrap stays. A 3rem first letter stays. A gilt 6rem first letter stays. letter-spacing of -0.25em stays. -5px stays. -0.15lh stays. -0.4cap stays. -0.6ex stays. -0.5ch stays. A class hook stays. Colour stays.

- **A clear mask of 5% from the left can no longer take The.** `linear-gradient(90deg, transparent 0 5%, #000 5%)` is dropped on the writing. 4% still only nicks T. 6% from the right still shows the sentence. A class hook stays. Colour stays.
- **A column that still splits keeps can no longer shred the line.** `column-width: 40px` and `28px` are dropped on the writing. `48px` still shows the words. `columns: 16px` and `56px` are dropped. `64px` still shows the words. `column-count: 23` stays. A class hook stays. Colour stays.
- **A 7px face can no longer leave a hairline.** `p { font-size: 7px }` is dropped. `8px` still reads. `html { font-size: 5px }` stays. A star at `5px` stays. Colour stays.
- **all: initial and all: revert can no longer paint the line black.** They reset the colour scheme, so the ink comes back as black on the dark desk. Both are dropped on the writing and on a star. `all: revert-layer` and `all: unset` still show the sentence. A class hook stays. Colour stays.
- **A nowrap indent of 60% can no longer walk page. off the sheet.** The indent is dropped. `55%` still shows the sentence. `60%` without nowrap still shows it. A class hook stays. Colour stays.
- **A 6rem first letter in the sheet colour can no longer cover The fox.** The sheet colour and the sheet background are dropped. The 6rem size stays, so the T is cream and the sentence still shows. A 3rem letter in the sheet colour stays. A gilt 6rem letter stays. A class hook stays. Colour stays.
- **A letter-spacing of -0.3em can no longer stack the words.** `-0.3em`, `-0.4em`, `-0.4rem`, `-40%`, `-6px`, `-8px`, `-0.2lh`, `-0.4lh`, `-0.5cap`, `-0.4ic`, and `-0.7ex` are dropped on the writing and where the value inherits from html. `-0.25em` still shows the sentence. `-0.2em` stays. `-5px` stays. `-0.15lh` stays. `-0.4cap` stays. `-0.6ex` stays. `-0.5ex` stays. `-0.5ch` stays. `-0.25ic` stays. A class hook stays. Colour stays.

Windows installer: not rebuilt this pass. The published installer remains Quire-Setup-1.9.16.exe.

Play bundle: unchanged, versionName `1.0.1`, versionCode `2`.

---

# Quire 1.9.86 — The first screen still has the writing

Released 22 November 2026.

1.9.85 still let a clear mask from the side take a word, a `rect()` from the left take The, a lab or oklch wash paint the sheet the colour of the ink, a thick outline pulled in cover the glyphs, and a column a few letters wide shred the line. Scored again on the same desk. A rule that still shows the writing stays. A clear mask of 4% from the left stays. A clear mask of 6% from the right stays. `rect()` at 4% stays. `section { background: lab(96% 0 0) !important }` stays. `lab(88% 2 6)` stays. `#fff` and `#f4efe6` stay. The same wash without `!important` stays. A 40px outline pulled only to -12px stays. `column-width: 28px` and `40px` stay. `column-count: 23` stays. `columns: 16px` stays. A vertical clear through 58% stays. A luminance fade from `#000` to `#fff` stays. `mask-mode: alpha` with transparent and black stays. Colour stays. A class hook stays.

- **A clear mask from the side can no longer take a word.** `linear-gradient(90deg, transparent 0 6%, #000 6%)` and `to right` at 8% or 30% are dropped on the writing. From the right, `270deg`, `to left`, and `-90deg` at 8%, 15%, and 20% are dropped. `mask: linear-gradient(90deg, transparent, black) luminance` is dropped. The same image split across two paragraph rules drops too. 4% from the left still shows the sentence. 6% and 4% from the right still show it. A vertical clear through 58% stays. A fade from `#000` to `#fff` stays. Alpha with transparent and black stays. A class hook stays. Colour stays.
- **A rect() from the left can no longer take The.** `clip-path: rect(0 100% 100% 6%)`, `10%`, and `15%` are dropped on a paragraph. 4% still shows the sentence. A class hook at 40% stays. Colour stays.
- **A lab or oklch wash can no longer paint the sheet the colour of the ink.** `section { background: lab(92% 1 4) !important }` and `oklch(0.93 0.01 90) !important` are dropped. The same rule without `!important` still shows the sentence. `lab(96% 0 0)`, `lab(88% 2 6)`, `#fff`, `#f4efe6`, and a navy sheet stay. `body` stays. A class hook stays. Colour stays.
- **A thick outline pulled in can no longer cover the glyphs.** `outline: 40px` with `outline-offset: -16px`, `-20px`, or `-30px` drops the outline on a paragraph. The offset stays. `-12px` still shows the sentence. A class hook stays. Colour stays.
- **A column a few letters wide can no longer shred the line.** `column-width: 16px` and `22px` are dropped on the writing. `28px` and `40px` still show the sentence. `column-count: 23` stays. `columns: 16px` stays. A class hook stays. Colour stays.

Windows installer: not rebuilt this pass. The published installer remains Quire-Setup-1.9.16.exe.

Play bundle: unchanged, versionName `1.0.1`, versionCode `2`.

---

# Quire 1.9.85 — The first screen still has the writing

Released 22 November 2026.

1.9.84 still let a clipped pad eat the line when the add-on never said border-box, a finished animation walk the writing off, a split sheet-coloured strike blank the line, and a section margin of -24vh walk the first line off the screen. Scored again on the same desk. A rule that still shows the writing stays. `padding-top: 26px` and `1.45em` inside a 40px clip stay. `box-sizing: content-box` with a 1.5em pad stays. `translateY(-20px)` in a finished animation stays. `rotate(8deg)` in a finished animation stays. `html` with `rotate(1turn)` stays. A strike of `0.5em` stays. `section { margin-top: -20vh }` stays. `section { margin-top: 70vh }` stays. A class hook stays. Colour stays.

- **A clipped pad can no longer eat the line on the desk's own border-box.** `p { padding-top: 2.2em; height: 2.4em; overflow: hidden }` drops the pad. `height: 40px` with `padding-top: 1.5em`, `27px`, or `32px` and `overflow: hidden` drops the pad. `26px` and `1.45em` still show the sentence. `box-sizing: content-box` still shows it. The height and the clip stay. A class hook stays. Colour stays.
- **A finished animation can no longer walk the writing off.** A keyframe that ends at `translateY(-200px)` or `rotate(12deg)`, played with `animation: 0s forwards` on a paragraph, drops the animation. `translateY(-20px)` still shows the sentence. `rotate(8deg)` still shows it. `rotate(1turn)` on `html` stays. A class hook stays. Colour stays.
- **A split sheet-coloured strike can no longer blank the line.** `text-decoration: line-through` with `text-decoration-thickness: 1em` and `text-decoration-color: #221e1a` drops the thickness. `0.5em` still shows the struck sentence. A class hook stays. Colour stays.
- **A section margin of -24vh can no longer walk the first line off the screen.** `section { margin-top: -24vh }` drops the margin. `-20vh` still shows the sentence. A downward margin through `70vh` still shows it. A class hook at `-40vh` stays. Colour stays.


Windows installer: not rebuilt this pass. The published installer remains Quire-Setup-1.9.16.exe.

Play bundle: unchanged, versionName `1.0.1`, versionCode `2`.

---

# Quire 1.9.84 — The first screen still has the writing

Released 21 November 2026.

1.9.83 still let a section scale of 1.16 walk the sheet off the first screen, a turn of 9deg take The off the sheet, an inset cream shadow of 14px cover the glyphs, a relative lift of -56px leave a ghost, a luminance mask of black blank the line, and `section { background: #ece6dc !important }` paint the sheet the colour of the ink. Scored again on the same desk. A rule that still shows the writing stays. `section { transform: scale(1.15) }` stays. `p { transform: rotate(8deg) }` stays. An inset shadow of 12px stays. `position: relative; top: -55px` stays. A luminance mask of `#080808` and of `#111` stays. `mask-mode: alpha` with black stays. A black-to-white luminance fade stays. `section { background: #ece6dc }` without `!important` stays. `section { background: #fff !important }` stays. `section { background: #f4efe6 !important }` stays. A navy sheet stays. `body { background: #ece6dc !important }` stays. `p { transform: scale(1.2) }` stays. `html { transform: scale(1.9) }` stays. `translateY(-50px)` stays. `margin-top: -70px` stays. Colour stays. A class hook stays.

- **A section scale of 1.16 can no longer walk the sheet off the first screen.** `section { transform: scale(1.16) }` is dropped. `scale(1.15)` and `scale(1.1)` still show the sentence. `p { transform: scale(1.2) }` stays. `html { transform: scale(1.9) }` stays. `html { transform: scale(2) }` stays dropped. Colour stays.
- **A turn of 9deg can no longer walk The off the sheet.** `rotate(9deg)`, `rotate(10deg)`, `rotate(18deg)`, `rotate(24deg)`, and `rotate(28deg)` are dropped on the writing. `rotate(8deg)` still shows the sentence. A class hook stays. Colour stays.
- **An inset cream shadow of 14px can no longer cover the glyphs.** `box-shadow: inset 0 0 0 14px #ece6dc` and `16px` are dropped on a paragraph. `12px` and `13px` still show the sentence. `20px` stays dropped. Colour stays.
- **A relative lift of -56px can no longer leave a ghost.** `position: relative; top: -56px` and `inset-block-start: -56px` drop the shift. The same top split across two paragraph rules drops too. `-55px` still shows the sentence. `left: -80px` with relative stays. `margin-top: -70px` stays. `translateY(-50px)` stays. The position stays. A class hook stays. Colour stays.
- **A luminance mask of black can no longer blank the line.** `mask-mode: luminance` with `linear-gradient(#000, #000)`, `black`, or `#060606` drops the image. The shorthand `mask: linear-gradient(#000, #000) luminance` is dropped. The same image split across two paragraph rules drops too. `#080808` and `#111` still show the sentence, dim. `#fff` stays. `mask-mode: alpha` with black stays. A fade from `#000` to `#fff` stays. `mask-mode` alone stays. A class hook stays. Colour stays.
- **An important ink background can no longer paint the sheet the colour of the writing.** `section { background: #ece6dc !important }` and the same `background-color` are dropped. The same rule without `!important` still shows the sentence. `#fff`, `#f4efe6`, and a navy sheet stay. `body` and `html` stay. A class hook stays. Colour stays.

Windows installer: not rebuilt this pass. The published installer remains Quire-Setup-1.9.16.exe.

Play bundle: unchanged, versionName `1.0.1`, versionCode `2`.

---

# Quire 1.9.83 — The first screen still has the writing

Released 21 November 2026.

1.9.82 still let a clip margin of -1px eat the open line when the paragraph has no set height, and a clipped line-height of 7px leave a hairline. Scored again on the same desk, a few published stays were ghosts: a shear of 0.18, a section scale of 1.2, an inset of 15px from both ends, a window or a clear mask at 60%, a 1em paper band, a shift of -88px, and a lift of -55px. A rule that still shows the writing stays. `overflow-clip-margin: -16px` inside `height: 2em` stays. `line-height: 0.3` with a clip stays. `line-height: 8px` with a clip stays. `matrix(1, 0.15, 0, 1)` stays. `section { transform: scale(1.1) }` stays. `inset(14px 0)` stays. `inset(18px 0 10px 0)` stays. A polygon and a mask at `58%` stay. `p::after` at `0.9em` stays. A bottom band at `1em` stays. A nested left-and-right band at `1.1em` stays. `translateX(-80px)` and `translateX(-70px)` stay. `translateY(-50px)` stays. `position: relative; left: -80px` stays. `circle(62%)` and `circle(61%)` stay. `html { transform: scale(1.9) }` stays. A split `line-height: 0.25` stays. Colour stays. A class hook stays.

- **A clip margin of -1px can no longer eat the open line.** `overflow-clip-margin: -1px` and `-16px`, with `overflow: clip` and no set height, drop the margin. The same pair split across two paragraph rules drops the margin too. `0` still shows the sentence. The same `-16px` and `-1px` inside `height: 2em` still show it. `-18px` inside that pair stays dropped. The clip stays. A class hook stays. Colour stays.
- **A clipped line of 7px can no longer leave a hairline.** `line-height: 1px`, `7px`, and `0.2em`, with `overflow: hidden` in the same rule, drop the line-height. `8px` and `0.4em` with the same clip still show the sentence. `0.3` with the same clip still shows it. `1px` with no clip stays. A split `line-height: 0.25` stays. A class hook stays. Colour stays.
- **A shear of 0.18 can no longer walk the line off the sheet.** `matrix(1, 0.18, 0, 1)`, `matrix(1, 0.45, 0, 1)`, and `matrix(1, 0.5, 0, 1)` are dropped on the writing. `matrix(1, 0.15, 0, 1)` still shows fox and the rest of the sentence. Colour stays.
- **A section scale of 1.2 can no longer walk the sheet off the first screen.** `section { transform: scale(1.2) }` and `scale(1.65)` are dropped. `scale(1.1)` still shows the sentence. `html { transform: scale(1.9) }` stays. Colour stays.
- **An inset of 15px from both ends can no longer leave a hairline.** `inset(15px 0)`, `inset(15.5px 0)`, and `inset(18px 0 12px 0)` are dropped on a paragraph. `inset(14px 0)` and `inset(18px 0 10px 0)` still read. `inset(20px 0 0 0)` still reads. A heading stays. A class hook stays. Colour stays.
- **A window or a clear mask at 60% can no longer leave a descender.** `polygon`, `xywh`, and `shape()` that start at `60%` are dropped on a paragraph. A linear mask clear through `60%` is dropped on the writing. `58%` still shows the sentence. A class hook stays. Colour stays.
- **A 1em paper band can no longer cover the glyphs.** `p::after` at `width: 100%` and `height: 1em` or `1.05em` drops the background. `0.9em` and `0.8em` still show the sentence. A bottom band at `1em` still shows it. A nested left-and-right band at `1.1em` still shows it. A class hook stays. Colour stays.
- **A shift of -88px, or a lift of -55px, can no longer walk the line off the sheet.** `translateX(-88px)`, `translateX(calc(-180px))`, `translate3d(-200px, 0, 0)`, and `translate: -140px 0` are dropped on the writing. `translateY(-55px)` is dropped. `position: relative; left: -90px` and `inset-inline-start: -120px` drop the shift. The same left split across two paragraph rules drops too. `translateX(-80px)` and `-70px` still show the sentence. `translateY(-50px)` still shows it. `left: -80px` with relative stays. An absolute `left: -280px` stays. A margin stays. `translateX(-25vw)` stays. `html { transform: translateX(-100px) }` stays. A class hook stays. Colour stays.

Windows installer: not rebuilt this pass. The published installer remains Quire-Setup-1.9.16.exe.

Play bundle: unchanged, versionName `1.0.1`, versionCode `2`.

---

# Quire 1.9.82 — The first screen still has the writing

Released 21 November 2026.

1.9.81 still let a centred circle of 60% or less take a run of words, a window at 62% leave a sliver, an ellipse parked under or over the line blank the writing, a clear mask through 62% ghost the line, a 1.1em paper band cover the glyphs, an inset of 15.5px blank the line from both ends, a deep indent or a relative shift walk the first words off, and a shear of 0.5 leave only the last word. Two rules on the same paragraph could do it when neither one did alone. A rule that still shows the writing stays. `circle(62%)` stays. `circle(68%)` stays. A polygon at `60%` and at `58%` stays. `ellipse(50% 22% at 50% 70%)` stays. `ellipse(50% 30% at 50% 40%)` stays. A mask that clears through `60%` stays. `p::after` at `1em` and `1.05em` stays. A nested left-and-right band at `1.1em` stays. `inset(15px 0)` stays. `inset(18px 0 12px 0)` stays. `text-indent: -2.5em` and `-40px` stay. `position: relative; left: -80px` stays. `position: absolute; left: -280px` stays. `matrix(1, 0.45, 0, 1)` stays. A split `line-height: 0.25` stays. Colour stays. A class hook stays. `html { text-indent: -8em }` stays. `* { text-indent: -8em }` stays.

- **A centred circle can no longer clip a run of words.** `circle(40%)`, `circle(46%)`, `circle(60%)`, and `circle(40% at 50% 50%)` are dropped on the writing. `circle(62%)` only shortens the first word, so it stays. `circle(68%)` still shows the sentence. A circle parked off to the side was already dropped. `html { clip-path: circle(40%) }` stays. A class hook stays. Colour stays.
- **A window under the line can no longer leave a sliver.** `polygon`, `xywh`, and `shape()` that start at `62%` or `65%` are dropped on a paragraph. `60%` and `58%` still show the sentence. A class hook stays. Colour stays.
- **An ellipse parked under or over the line can no longer blank the writing.** `ellipse(50% 20% at 50% 80%)` and `ellipse(50% 20% at 50% 75%)` are dropped. `ellipse(50% 22% at 50% 10%)` and `ellipse(50% 20% at 50% 22%)` are dropped too. `ellipse(50% 22% at 50% 70%)` still shows the sentence. `ellipse(50% 30% at 50% 40%)` still shows it. A centred `ellipse(50% 20%)` still shows it. A class hook stays. Colour stays.
- **A clear mask can no longer ghost the line.** A linear mask that is clear through `62%` or `66%` is dropped on the writing. `60%` still shows the sentence. `conic-gradient(from 90deg, transparent 0 70%, #000 0)` is dropped. `270deg` of ink still reads. A radial `ellipse 40% 20%` is dropped. `ellipse 40% 30%` stays. `radial-gradient(circle at 0 0, #000 40%, transparent 40%)` stays. Colour stays.
- **A 1.1em paper band can no longer cover the glyphs.** `p::after` at `width: 100%` and `height: 1.1em` or `20px` drops the background. The same band pinned to the bottom at `1.1em` drops it too. `1em` and `1.05em` still show the sentence. A nested left-and-right band at `1.1em` still shows it. A paper-coloured `::before` string long enough to be a line drops its background. The words of the pseudo stay. A class hook stays. Colour stays.
- **An inset of 15.5px can no longer blank the line.** `inset(15.5px 0)` is dropped on a paragraph. `inset(15px 0)` still reads. `inset(18px 0 12px 0)` still reads. `inset(16px 0)` and `inset(18px 0)` stay dropped. A heading stays. A class hook stays. Colour stays.
- **A deep indent or a relative shift can no longer walk the first words off.** `text-indent: -4em`, `-8em`, and `-56px` are dropped on the writing. `-2.5em` and `-40px` still show the sentence. `-20px` with `overflow: hidden` still shows it. `position: relative; left: -100px` drops the left. `-80px` with relative stays. An absolute `left: -280px` stays. `html` and a star at `-8em` stay. A class hook stays. Colour stays.
- **A shear of 0.5 can no longer leave only the last word.** `matrix(1, 0.5, 0, 1)` is dropped on the writing. `matrix(1, 0.45, 0, 1)` still reads. `matrix(1, 0.55, 0, 1)` stays dropped. Colour stays.
- **Two rules on the same paragraph can no longer hide the line together.** `p { height: 40px; overflow: hidden }` beside `p { padding-top: 30px }` drops the pad. `p { overflow: clip }` beside `p { overflow-clip-margin: -20px }` drops the margin. A split `line-height: 0.25` stays. The height and the clip stay. Colour stays.

Windows installer: not rebuilt this pass. The published installer remains Quire-Setup-1.9.16.exe.

Play bundle: unchanged, versionName `1.0.1`, versionCode `2`.

---

# Quire 1.9.81 — The first screen still has the writing

Released 20 November 2026.

1.9.80 dropped shifts, indents, and a 58% window that still show the sentence. It also still let a 1.12em paper band cover the glyphs, a window at 66% leave a sliver, a clear mask through 67% ghost the line, and an ellipse parked off the line blank the writing. A two-sided inset that removes the line stays dropped. A rule that still shows the writing stays. `translateX(-70px)` stays. `text-indent: -20px` with a clip stays. `text-indent: -8em` stays. `left: -80px` stays. A polygon at `65%` and at `58%` stays. `inset(15px 0)` stays. `inset(18px 0 12px 0)` stays. `p::after` at `1.1em` and `20px` stays. A mask that clears through `66%` stays. `ellipse(50% 20% at 50% 80%)` stays. Colour stays. A class hook stays.

- **A shift, an indent, and a 58% window stay when the sentence still shows.** `translateX(-56px)` and `translateX(-70px)` stay. `left: -80px` stays. `text-indent: -20px` with `overflow: hidden` stays. `text-indent: -56px` and `-8em` stay. `polygon` and `xywh` that start at `58%` or `65%` stay. Colour stays.
- **A two-sided inset that removes the line stays dropped.** `inset(16px 0)`, `inset(18px 0)`, and `inset(18px 0 14px 0)` are dropped on a paragraph. `inset(15px 0)` still reads. `inset(18px 0 12px 0)` still reads. `inset(14px 0)` still reads. A heading stays. A class hook stays. Colour stays.
- **A 1.12em paper band can no longer cover the glyphs.** `p::after` at `width: 100%` and `height: 1.12em`, `1.15em`, or `21px` drops the background. The same band nested under `p` drops too. `1.1em`, `1em`, and `20px` still show the sentence. A nested left-and-right band at `1.1em` still shows it. The height stays. Colour stays. A class hook stays.
- **A window under the line can no longer leave a sliver.** `polygon(0 66%, 100% 66%, 100% 100%, 0 100%)` and `xywh(0 66% 100% 34%)` are dropped on a paragraph. `65%` still shows the sentence. A clear mask through `67%` is dropped on the writing. `66%` still shows the sentence. A class hook stays. Colour stays.
- **An ellipse parked off the line can no longer blank the writing.** `ellipse(50% 20% at 50% 85%)` and `ellipse(50% 20% at 50% 100%)` are dropped on the writing. `ellipse(50% 18% at 50% 12%)` and `ellipse(50% 16% at 50% 10%)` are dropped too. `ellipse(50% 20% at 50% 80%)` and `ellipse(50% 22% at 50% 10%)` still show the sentence. A centred `ellipse(50% 20%)` still shows it. A class hook stays. Colour stays.

Windows installer: not rebuilt this pass. The published installer remains Quire-Setup-1.9.16.exe.

Play bundle: unchanged, versionName `1.0.1`, versionCode `2`.

---


# Quire 1.9.80 — The first screen still has the writing

Released 20 November 2026.

1.9.79 still let a shift walk the first line off the sheet, a clipped indent eat the first word, and a cut from both ends leave nothing. A rule that still shows the writing stays. `p { transform: translateX(-40px) }` stays. `p { text-indent: -16px }` with `overflow: hidden` stays. `p { text-indent: -40px }` stays. `p { left: -48px }` stays. `p { margin-left: -80px }` stays. `p { position: absolute; left: -280px }` stays. `p { clip-path: inset(20px 0 0 0) }` stays. `p { clip-path: inset(1.1em 0 0 0) }` stays. `p { clip-path: inset(14px 0) }` stays. `p { clip-path: polygon(0 55%, 100% 55%, 100% 100%, 0 100%) }` stays. Colour stays.

- **A shift can no longer walk the line off the sheet.** `translateX(-56px)` and `translateX(-70px)` are dropped on the writing. `left: -80px` is dropped on a paragraph the sheet already positions. `text-indent: -56px` and `-8em` are dropped. `translateX(-40px)` still shows the sentence. `left: -48px` still shows it. `text-indent: -40px` and `-2.5em` still show it. An absolute `left: -280px` stays. A margin stays. A class hook stays. Colour stays.
- **A clipped indent of -20px can no longer eat the first word.** `text-indent: -20px` with `overflow: hidden` drops the indent. `-16px` with the same clip still shows the sentence. The clip stays. Colour stays.
- **A cut from both ends can no longer blank the line.** `inset(15px 0)`, `inset(18px 0)`, and `inset(18px 0 12px 0)` are dropped on a paragraph. `polygon(0 58%, 100% 58%, 100% 100%, 0 100%)` and `xywh(0 58% 100% 42%)` are dropped. `inset(14px 0)` still reads. `inset(20px 0 0 0)` and `inset(1.1em 0 0 0)` still read. `inset(18px 0 10px 0)` and `inset(16px 0 8px 0)` still read. A 55% window still reads. A heading stays. A class hook stays. Colour stays.

Windows installer: not rebuilt this pass. The published installer remains Quire-Setup-1.9.16.exe.

Play bundle: unchanged, versionName `1.0.1`, versionCode `2`.

---

# Quire 1.9.79 — The first screen still has the writing

Released 20 November 2026.

1.9.78 still let MarkText paint the line the colour of the dark sheet, a 1.15em inset eat the line from the top or the bottom, a short rect() window miss it, a path of 36px or less miss it, a thin ellipse parked off the line miss it, a logical border eat it inside a border-box, a 16px outline pulled to -14px cover it, a 0.9em outline pulled to -0.8em cover it, and a 1.5em pad ghost it. A rule that still shows the writing stays. `p { color: CanvasText }` stays. `p { color: GrayText }` stays. `p { clip-path: inset(1.1em 0 0 0) }` stays. `p { clip-path: inset(20px 0 0 0) }` stays. `p { clip-path: rect(0px 100% 14px 0px) }` stays. `p { clip-path: path('M0 0 L40 0 L0 40 Z') }` stays. `p { clip-path: ellipse(50% 12% at 50% 50%) }` stays. `p { border-block-start: 1.6em solid #221e1a }` inside a 2.4em border-box stays. `p { outline: 14px solid #221e1a; outline-offset: -12px }` stays. `p { outline: 16px solid #221e1a; outline-offset: -8px }` stays. `p { outline: 0.85em solid #221e1a; outline-offset: -0.75em }` stays. `p { box-sizing: border-box; height: 40px; padding-top: 1.45em }` stays. `p { padding-bottom: 1.5em }` in that pair stays. Colour stays.

- **MarkText can no longer sit on the dark sheet.** `p { color: MarkText }` drops the colour. It stays black when the scheme is dark, so the line disappears. `CanvasText` and `GrayText` still read. A class hook stays. Colour stays.
- **A 1.15em inset can no longer eat the line.** `inset(1.15em 0 0 0)` and `inset(1.2em 0 0 0)` and `inset(0 0 1.2em 0)` are dropped on the writing. `inset(1.1em 0 0 0)`, `inset(1em 0 0 0)`, and `inset(20px 0 0 0)` still show the sentence. A class hook stays. Colour stays.
- **A short rect() window can no longer miss the line.** `rect(0px 100% 8px 0px)`, `rect(0px 100% 12px 0px)`, and `rect(0px 100% 13px 0px)` are dropped on the writing, including a percent width beside a pixel height. `rect(0px 100% 14px 0px)` still shows the sentence. Colour stays.
- **A path of 36px or less can no longer miss the line.** `path('M0 0 L12 0 L0 12 Z')` is dropped on the writing. A 40px triangle stays. A curve stays. A class hook stays. Colour stays.
- **A thin ellipse parked off the line can no longer miss it.** `ellipse(55% 12% at 15% 20%)` is dropped on the writing. A centred `ellipse(50% 12% at 50% 50%)` still shows the sentence. Colour stays.
- **A logical border can no longer eat the line.** `border-block-start: 1.9em` inside `height: 2.4em` with `box-sizing: border-box` and `overflow: hidden` drops the border. `1.6em` in that pair still shows the sentence. The height and the clip stay. A class hook stays. Colour stays.
- **A 16px outline pulled to -14px can no longer cover the line.** `outline: 18px` with `outline-offset: -16px`, `outline: 16px` with `outline-offset: -14px`, and `outline: 0.9em` with `outline-offset: -0.8em` drop the outline, on the writing and on a star. `14px` pulled to `-12px` still shows the sentence. `16px` pulled only to `-8px` stays. `0.85em` pulled to `-0.75em` stays. The offset stays. A class hook stays. Colour stays.
- **A 1.5em pad can no longer ghost the line.** `padding-top: 1.5em` inside `height: 40px` with `box-sizing: border-box` and `overflow: hidden` drops the padding. `1.45em` and `26px` in that pair still show the sentence. `padding-bottom: 1.5em` still shows it. The same top pad without `border-box` stays. The height and the clip stay. A class hook stays. Colour stays.

Windows installer: not rebuilt this pass. The published installer remains Quire-Setup-1.9.16.exe.

Play bundle: unchanged, versionName `1.0.1`, versionCode `2`.

---


# Quire 1.9.78 — The first screen still has the writing

Released 19 November 2026.

1.9.77 still let a border-box pad that leaves 13px ghost the line, and a circle or ellipse parked off the line blank the writing. A rule that still shows the writing stays. `p { box-sizing: border-box; height: 40px; padding-top: 26px }` stays. `p { clip-path: circle(46%) }` stays. `p { clip-path: circle(40% at 50% 50%) }` stays. `p { clip-path: ellipse(60% 50%) }` stays. Colour stays.

- **A border-box pad that leaves 13px can no longer ghost the line.** `padding-top: 27px` inside `height: 40px` with `box-sizing: border-box` and `overflow: hidden` drops the padding. `26px` in that pair still shows the sentence. The same pad without `border-box` stays. The height and the clip stay. Colour stays.
- **A circle or ellipse parked off the line can no longer blank the writing.** `circle(46% at 78% 50%)` and `ellipse(40% 60% at 75% 50%)` are dropped on the writing. A centred `circle(46%)`, `circle(40%)`, and `circle(40% at 50% 50%)` still show the sentence. `ellipse(60% 50%)` still shows it. A class hook stays. Colour stays.

Windows installer: not rebuilt this pass. The published installer remains Quire-Setup-1.9.16.exe.

Play bundle: unchanged, versionName `1.0.1`, versionCode `2`.

---

# Quire 1.9.77 — The first screen still has the writing

Released 18 November 2026.

1.9.76 still let a left cut of 3% eat the first word, a border-box pad that leaves 12px ghost the line, and a clipped line-height of 0.25 leave a sliver. A rule that still shows the writing stays. `p { clip-path: inset(0 0 0 2.5%) }` stays. `p { clip-path: inset(0 0 0 1em) }` stays. `p { box-sizing: border-box; height: 40px; padding-top: 26px }` stays. `p { line-height: 0.3 }` stays. Colour stays.

- **A left cut of 3% can no longer eat the first word.** `inset(0 0 0 3%)`, `inset(0 0 0 1.25em)`, `polygon(4% 0, 100% 0, 100% 100%, 4% 100%)`, and `xywh(4% 0 96% 100%)` are dropped on the writing. `2.5%`, `1em`, and `xywh(2% 0 98% 100%)` still show the sentence. A cut from the right stays. A class hook stays. Colour stays.
- **A border-box pad that leaves 12px can no longer ghost the line.** `padding-top: 28px` inside `height: 40px` with `box-sizing: border-box` and `overflow: hidden` drops the padding. `26px` in that pair still shows the sentence. The same pad without `border-box` stays. The height and the clip stay. Colour stays.
- **A clipped line-height of 0.25 can no longer leave a sliver.** `line-height: 0.25` with `overflow: hidden` drops the line-height. `0.3` with the same clip still shows the sentence. `0.25` with no clip stays. Colour stays.

Windows installer: not rebuilt this pass. The published installer remains Quire-Setup-1.9.16.exe.

Play bundle: unchanged, versionName `1.0.1`, versionCode `2`.

---

# Quire 1.9.76 — The first screen still has the writing

Released 18 November 2026.

1.9.75 still let a zoom of 0.26 ghost the writing, a top band of 40% leave a sliver, a clip margin of -18px eat the line, a page scale of 1.7 or 2 walk the sheet off, and 35vw of padding on the root clip the tail. A rule that still shows the writing stays. `p { zoom: 0.28 }` stays. `p { clip-path: polygon(0 0, 100% 0, 100% 45%, 0 45%) }` stays. `p { overflow-clip-margin: -16px }` stays. `section { transform: scale(1.65) }` stays. `html { transform: scale(1.9) }` stays. `html { padding-left: 30vw }` stays. Colour stays.

- **A zoom of 0.26 can no longer ghost the writing.** `p { zoom: 0.26 }` is dropped. `zoom: 0.28` and `div p { zoom: 0.3 }` still read. Colour stays.
- **A top band of 40% can no longer leave a sliver.** `polygon(0 0, 100% 0, 100% 40%, 0 40%)` and `xywh(0 0 100% 40%)` are dropped on the writing. `45%` still shows the sentence. A class hook stays. Colour stays.
- **A clip margin of -18px can no longer eat the line.** `overflow-clip-margin: -18px` and `-20px`, with `overflow: clip`, drop the margin. `-16px` on a 2em line still reads. The clip stays. Colour stays.
- **A page scale can no longer walk the sheet off.** `section { transform: scale(1.7) }` and `html { transform: scale(2) }` are dropped. `section { transform: scale(1.65) }` and `html { transform: scale(1.9) }` still read. `section { transform: scale(0.2) }` stays. Colour stays.
- **35vw of padding on the root can no longer clip the tail.** `html` and `body` `padding-left: 35vw` are dropped. `30vw` and `6vw` still read. `.note { padding-left: 40vw }` stays. Colour stays.

Windows installer: not rebuilt this pass. The published installer remains Quire-Setup-1.9.16.exe.

Play bundle: unchanged, versionName `1.0.1`, versionCode `2`.

---

# Quire 1.9.75 — The first screen still has the writing


Released 17 November 2026.

1.9.74 still let a centre-origin scale of 1.5, a flattened scaleY(0.5), a nested zoom of 1.08, a page zoom of 2, a font aspect of 0.3, an inset that keeps under half the line, a clipped 28em pad, and a paired skew paint out the first line. A rule that still shows the writing stays. `p { transform: scale(1.2) }` stays. `p { transform: scaleY(0.55) }` stays. `div { zoom: 1.05 }` stays. `html { zoom: 1.8 }` stays. `p { font-size-adjust: 0.4 }` stays. `p { clip-path: inset(0 0 40% 0) }` stays. `p { padding-left: 20em }` with the same clip stays. `p { transform: skewX(60deg) }` stays. Colour stays.

- **scale(1.5) from the centre can no longer walk the line off.** `scale(1.5)`, `scaleX(2)`, and `matrix(1.5, 0, 0, 1)` are dropped. `scale(1.2)` and `matrix(1.2, 0, 0, 1)` still read. `matrix(1, 0.45, 0, 1)` stays. Colour stays.
- **scaleY(0.5) can no longer flatten the line.** `scaleY(0.5)` is dropped. `scaleY(0.55)` still reads. Colour stays.
- **A nested zoom of 1.08 can no longer compound the boxes.** `div { zoom: 1.08 }` and `div { transform: scale(1.15) }` are dropped. `zoom: 1.05` and `scale(1.1)` still show the sentence. Colour stays.
- **Zoom 2 on the page can no longer shove the first words off.** `html { zoom: 2 }` and `section { zoom: 2 }` are dropped. `zoom: 1.8` still shows the sentence. Colour stays.
- **A font aspect of 0.3 can no longer ghost the letters.** `font-size-adjust: 0.15`, `0.2`, `0.25`, and `0.3` are dropped on the writing and on `html`. `0.4` still shows the sentence. `from-font` stays. A class hook stays. Colour stays.
- **An inset that keeps under half the line can no longer leave a sliver.** `clip-path: inset(0 0 55% 0)` is dropped. `inset(0 0 40% 0)` still shows the sentence. Colour stays.
- **A clipped 28em pad can no longer leave the tail.** `padding-left: 28em` with `overflow: hidden` and `height: 1.6em` drops the padding. `20em` in that pair still shows the sentence. `padding-left: 36em` with no clip stays. Colour stays.
- **A paired skew can no longer smear the line.** `skewX(40deg) skewY(15deg)` and `skewX(55deg) skewY(25deg)` are dropped. `skewX(60deg)` and `skewY(20deg)` still read. Colour stays.

Windows installer: not rebuilt this pass. The published installer remains Quire-Setup-1.9.16.exe.

Play bundle: unchanged, versionName `1.0.1`, versionCode `2`.

---

# Quire 1.9.74 — The first screen still has the writing

Released 17 November 2026.

1.9.73 still let a relative lab or lch lightness scaled onto the sheet, 67vh of padding on the writing, a 14vi face, a 35 degree turn, 5vw of letter-spacing, a clipped vertical line, a 0.55 shear, and a page under 720px wide paint out the first line. A rule that still shows the writing stays. `p { color: lab(from #ece6dc calc(l * 0.4) a b) }` stays. `p { padding-top: 66vh }` stays. `p { font-size: 12vi }` stays. `p { transform: rotate(28deg) }` stays. `p { letter-spacing: 4vw }` stays. `p { writing-mode: vertical-rl }` stays. `p { transform: matrix(1, 0.5, 0, 1) }` stays. `section { width: 720px }` stays. Colour stays.

- **A relative lab or lch lightness can no longer wash the ink.** `lab(from #ece6dc calc(l * 0.15) a b)` and `calc(l * 0.3)` are dropped, and the same scale in lch. `calc(l * 0.4)` still reads. `lab(from red l a b)` stays. Colour stays.
- **67vh of padding on the writing can no longer push the line off the first screen.** `padding-top` and `padding-block-start` at `67vh` are dropped. `66vh` still reads. `padding-bottom: 90vh` stays. Colour stays.
- **A 14vi face can no longer leave two words.** `p { font-size: 14vi }` and `font: 14vi Georgia, serif` are dropped. `12vi` still reads. `18vb` and `9svh` still read. `170px` still reads. Colour stays.
- **transform: rotate(35deg) can no longer leave a scrap.** `rotate(35deg)` and `rotate(70deg)` are dropped. `rotate(28deg)` and `rotate(18deg)` still read. `rotate: 24deg` stays. Colour stays.
- **5vw of letter-spacing can no longer grid the line.** `5vw` and `8vw` are dropped. `4vw` and `3em` still read. Colour stays.
- **A clipped vertical line can no longer scramble the letters.** `writing-mode: vertical-rl` with `height: 1.3em` and `overflow: hidden` drops the mode. The height stays. `2em` with the same clip still reads. A bare `vertical-rl` stays. Colour stays.
- **A shear of 0.55 can no longer leave a scrap.** `matrix(1, 0.55, 0, 1)` is dropped. `matrix(1, 0.5, 0, 1)` and `matrix(1, 0.45, 0, 1)` still read. Colour stays.
- **A page under 720px wide can no longer clip the first line.** `section`, `html`, and `body` at `710px` or `55vw` drop the width. `720px` and `56vw` still read. `div { width: 200px }` stays. `.note { width: 200px }` stays. Colour stays.

Windows installer: not rebuilt this pass. The published installer remains Quire-Setup-1.9.16.exe.

Play bundle: unchanged, versionName `1.0.1`, versionCode `2`.

---

# Quire 1.9.73 — The first screen still has the writing

Released 16 November 2026.

1.9.72 still let a negative z-index, a unitless matrix3d shift of 800, an inward outline on the letters, a 1.5em band with width 100%, a clipped 70vw column gap, an oklch lightness scaled to the sheet, and a translucent display-p3 cream paint out the first line. A rule that still shows the writing stays. `p { z-index: 0 }` stays. `matrix3d` at 400 stays. `p { outline: 16px solid #221e1a; outline-offset: -12px }` stays. `p { transform: matrix(1, 0.45, 0, 1) }` stays. `p { column-count: 8 }` stays. Colour stays.

- **A negative z-index can no longer paint the writing behind the sheet.** `p`, `div`, and `section` at `z-index: -1` are dropped. `z-index: 0` still reads. `.note { z-index: -1 }` stays. Colour stays.
- **A unitless matrix3d shift of 800 can no longer walk the line off the sheet.** `matrix3d(..., 800, 400, 0, 1)` is dropped. A shift of 400 still reads. Colour stays.
- **An inward outline on the letters can no longer cover the first line.** `24px` with `-20px`, `30px` with `-28px`, `40px` with `-36px`, and `2em` with `-1.6em` are dropped. `16px` with `-12px` still reads. A `40px` outline on `header + div` stays. Colour stays.
- **A 1.5em band with width 100% can no longer cover the first line.** `p::after` at `left: 0`, `width: 100%`, and `height: 1.5em` drops the background. `1em` of that band still reads. A left-and-right band at `1em` was already dropped. `0.8em` still reads. Colour stays.
- **A clipped 70vw column gap can no longer leave one word.** `p { column-count: 2; column-gap: 70vw; height: 1.4em; overflow: hidden }` drops the count. The same gap with no clip still reads. `column-count: 8` still reads. Colour stays.
- **An oklch lightness scaled to the sheet can no longer wash the ink.** `oklch(from #ece6dc calc(l * 0.2) c h)` is dropped. `calc(l * 0.55)` still reads. `oklch(from red l c h)` stays. Colour stays.
- **A translucent display-p3 cream can no longer leave a ghost.** `color(display-p3 0.93 0.9 0.86 / 0.05)` is dropped. `color(srgb 0.8 0.15 0.1)` still reads. Colour stays.

Windows installer: not rebuilt this pass. The published installer remains Quire-Setup-1.9.16.exe.

Play bundle: unchanged, versionName `1.0.1`, versionCode `2`.

---

# Quire 1.9.72 — The first screen still has the writing

Released 16 November 2026.

1.9.71 still let an ink variable painted with the sheet, a paper variable painted with the ink, a 20px inset cream shadow, a 180px face, 18em of word-spacing, a -10em indent, a 30 degree vertical skew, a -50% shift, a 76vh title, 6.4in of sheet padding, a 54px frame, 1in of padding on every div, a 13cqi face, a tiny container face, a 3px repeating mask, a radial window of 48px, a 1em paper band, and a turned matrix paint out the first line. A rule that still shows the writing stays. `p { color: var(--color-ink) }` stays. `p { color: red }` stays. `p { font-size: 170px }` stays. `p { word-spacing: 16em }` stays. `p { text-indent: -8em }` stays. `[data-border] { height: 56px }` stays. `[data-border] { padding-top: 6.2in }` stays. `div { padding-top: 0.8in }` stays. `header { margin-bottom: 75vh }` stays.

- **An ink or paper variable can no longer wash the desk.** `:root`, `*`, `body`, `section`, `div`, `[data-border]`, and `[data-recipe]` may not set `--color-ink` to the sheet, to transparent, or to a paper variable. They may not set `--color-paper-raised` to the ink. `--color-ink: #ece6dc` and `--color-ink: red` stay. `--color-paper-raised: #111` stays. Colour stays.
- **An inset cream shadow of 20px can no longer cover the letters.** `box-shadow: inset 0 0 0 20px #ece6dc` is dropped. `16px` still reads. Colour stays.
- **A 180px face can no longer leave a single word.** `p { font-size: 180px }` and `p { font: 180px Georgia, serif }` are dropped. `170px` still reads. Colour stays.
- **18em of word-spacing can no longer park the sentence.** `p { word-spacing: 18em }` is dropped. `16em` still reads. Colour stays.
- **A -10em indent can no longer leave the tail of the line.** `p { text-indent: -10em }` and `-18em` are dropped. `-8em` still reads. Colour stays.
- **skewY(30deg) can no longer smear the line.** `skewY(30deg)` and `skew(0deg, 30deg)` are dropped. `skewY(20deg)`, `skewX(60deg)`, and `skew(60deg, 0deg)` still read. Colour stays.
- **A -50% shift can no longer leave one word.** `translateX(-50%)` and `translate: -50%` are dropped. `-40%` still reads. Colour stays.
- **76vh on the title can no longer push the writing off.** `header` and `textarea` at `76vh` are dropped. `75vh` still reads. Colour stays.
- **6.4in of padding on the sheet frame can no longer ghost the first line.** `[data-border] { padding-top: 6.4in }` is dropped. `6.2in` and `6in` still read. Colour stays.
- **A sheet frame of 54px can no longer clip the first line.** `[data-border] { height: 54px }` and `max-height: 54px` are dropped. `56px` still reads. A plain `div` stays. Colour stays.
- **1in of padding on every div can no longer stack the writing off.** `div { padding-top: 1in }` and `1.5in` are dropped. `0.8in` still reads. Colour stays.
- **13cqi can no longer walk the line off the first screen.** `font-size: 13cqi` and `font: 13cqi Georgia, serif` are dropped. `12cqi` still reads. Colour stays.
- **A tiny container can no longer blank a cqi or cqh face.** A container `8px` wide with `font-size: 10cqi`, or `2px` tall with `font-size: 8cqh`, drops the face. The container stays. `8cqw` with no set width still reads. Colour stays.
- **A repeating mask 3px wide can no longer leave a ghost.** `3px` is dropped. `4px` still reads. Colour stays.
- **A radial window of 48px can no longer leave one word.** A pixel window through `48px` is dropped. A window of `40%` still reads. Colour stays.
- **A 1em paper band can no longer cover the glyphs.** `p::before` at `height: 1em` drops the background. `0.8em` still reads. Colour stays.
- **A turned matrix can no longer scramble the line.** `matrix(0.2, 1.2, -1.2, 0.2)` and `matrix(1, 0.8, -0.2, 1)` are dropped. `matrix(1, 0.45, 0, 1)` still reads. Colour stays.

Windows installer: not rebuilt this pass. The published installer remains Quire-Setup-1.9.16.exe.

Play bundle: unchanged, versionName `1.0.1`, versionCode `2`.

---


# Quire 1.9.71 — The first screen still has the writing

Released 15 November 2026.

1.9.70 still let a cream wash, a missing-attribute colour, a few-pixel mask, a zero inline face, a tall pad on the sheet, a paper band, a short frame, an ink variable used as paint, a conic wedge, a hairline repeat, a tiny path, and a wide letter-spacing paint out the first line. A rule that still shows the writing stays. `p { color: var(--color-ink) }` stays. `p { letter-spacing: 2em }` and `3em` stay. `p { clip-path: path('M0 0 L10 0 L10 10 Z') }` stays. `[data-border] { height: 56px }` stays. `[data-border] { padding-top: 6in }` stays.

- **A cream gradient on the writing can no longer paint out the letters.** `p { background-image: linear-gradient(#ece6dc, #ece6dc) }` is dropped. `linear-gradient(#c4a574, #221e1a)` still reads. Colour stays.
- **An attr() colour can no longer fall back to the page.** `p { color: attr(data-x color, #221e1a) }` is dropped. `attr(data-x color, red)` stays. Colour stays.
- **A radial mask a few pixels across can no longer hide the letters.** A `2px` window is dropped, including a page window of `8px` whose position was `50%`. A window of `40%` still reads. Colour stays.
- **A zero inline container can no longer blank a cqi or cqw face.** `section { container-type: inline-size; width: 0 }` with `p { font-size: 10cqi }` drops the face. The container stays. `8cqw` with no zero width still reads. Colour stays.
- **7in of padding on the sheet frame or the recipe can no longer walk the first line off.** `[data-border] { padding-top: 8in }` and `[data-recipe] { padding-top: 9in }` are dropped. `6in`, `4in`, and `3in` still read. Colour stays.
- **A paper band on the writing can no longer cover the first line.** `p::before` at `1.8em`, `100%`, `50%`, or a positioned `80%` drops the background. `div::after` at `2em` still reads. `30%` on `p { position: relative }` still reads. Colour stays.
- **A sheet frame of 48px can no longer clip the first line.** `[data-border] { height: 48px }` and `max-height: 40px` are dropped. `56px` and `80px` still read. `[data-recipe] { height: 16px }` and `div { height: 48px }` stay. Colour stays.
- **The ink colour, used as a background, can no longer paint out the letters.** `var(--color-ink)` and `var(--color-cream)` as a background are dropped. `p { color: var(--color-ink) }` stays. Colour stays.
- **An inset cream shadow on the sheet frame can no longer wash the page.** `[data-border] { box-shadow: inset 0 0 0 400px #ece6dc }` is dropped. Colour stays.
- **A conic mask under three quarters of the circle can no longer hide the line.** `2deg`, `40%`, and `180deg` are dropped. `270deg` still reads. Colour stays.
- **A repeating mask one or two pixels wide can no longer leave a ghost.** `1px` and `2px` are dropped. `4px` still reads. Colour stays.
- **A path a few pixels across can no longer clip the letters away.** A `4px` triangle on the writing is dropped. A `10px` triangle stays. Colour stays.
- **60px of letter-spacing can no longer grid the line.** `p { letter-spacing: 60px }` is dropped. `2em` and `3em` still read. Colour stays.

Windows installer: not rebuilt this pass. The published installer remains Quire-Setup-1.9.16.exe.

Play bundle: unchanged, versionName `1.0.1`, versionCode `2`.

---


# Quire 1.9.70 — The first screen still has the writing

Released 15 November 2026.

1.9.69 still let a narrow column shorthand, a column under 240px on every div, a flat turn of the writing, an edge turn, a stacked inch of padding, a tall page pad, a reversed letter order, a zero box, a zero grid row, and a darkened relative colour paint out the first line. A rule that still shows the writing stays. `p { columns: 16px }` stays. `div { columns: 240px }` stays. `p { rotate: 24deg }` stays. `p { transform: rotate(18deg) }` stays. `div { padding-top: 1.5in }` stays. `section { padding-top: 70vh }` stays. `p { direction: rtl }` stays. `p { contain: size }` stays.

- **A column of 12px on the writing can no longer shred the letters.** `p { columns: 12px }` and `8px` are dropped. `p { columns: 16px }` still reads. Colour stays.
- **A column of 160px on every div can no longer blank the first screen.** `div { columns: 120px }` and `160px` are dropped. `div { columns: 240px }` and `columns: 2` still read. Colour stays.
- **rotate: 40deg on the writing can no longer shred the line.** `p { rotate: 40deg }`, `70deg`, and `0.25turn` are dropped. `p { rotate: 24deg }` and `transform: rotate(18deg)` still read. Colour stays.
- **rotate: x 80deg can no longer walk the line off the sheet.** `p { rotate: x 80deg }` is dropped. `p { rotate: x 40deg }` still reads. Colour stays.
- **2in of padding on every div can no longer stack the writing off the first screen.** `div { padding-top: 2in }` and `8in` are dropped. `1.5in` still reads. Colour stays.
- **80vh of padding on the page can no longer blank the first screen.** `section { padding-top: 80vh }` is dropped. `70vh` still reads. Colour stays.
- **A letter-order override can no longer reverse the line.** `p { unicode-bidi: bidi-override }` and `isolate-override` are dropped. `p { direction: rtl }` still reads. Colour stays.
- **contain: size on a zero box can no longer blank the line.** `p { contain: size; width: 0; height: 0 }` drops the zero size. `p { contain: size }` still reads. Colour stays.
- **A zero grid row on every div can no longer collapse the sheet.** `div { grid-template-rows: 0fr }` is dropped. The sheet already clips, so the rule does not need its own overflow. `8px` still reads. Colour stays.
- **A relative colour that scales the ink down to the sheet is dropped.** `p { color: rgb(from #ece6dc calc(r * 0.05) calc(g * 0.05) calc(b * 0.05)) }` is dropped. `rgb(from red r g b)` still reads. Colour stays.
- **Typecheck no longer dies on the checker stack.** The script gives the checker a larger stack, and the colour-mix weights and zip bytes are typed so the checker can finish. Writing is unchanged.

Windows installer: not rebuilt this pass. The published installer remains Quire-Setup-1.9.16.exe.

Play bundle: unchanged, versionName `1.0.1`, versionCode `2`.

---

# Quire 1.9.69 — The first screen still has the writing

Released 14 November 2026.

1.9.68 still let thirty columns, a half-page park, a font shorthand on an open size container, a short clipped page, and a mask window paint out the first line. A column of 120px on every div still reads, and 1.9.67 had been dropping it. That stays. A rule that still shows the writing stays. `p { column-count: 20 }` stays. `div { columns: 120px }` stays. `p { position: absolute; left: -280px }` stays.

- **Thirty columns on the writing can no longer shred the letters.** `p { column-count: 30 }` leaves single letters. It is dropped. `p { column-count: 20 }` still reads. Colour stays.
- **A column of 120px on every div still reads.** `div { columns: 120px }` is no longer dropped. `80px` and `40px` still are. `160px` still reads. Colour stays.
- **An absolute line at -50% can no longer leave a sliver.** `p { position: absolute; left: -50% }` drops the offset. The position stays. `left: -280px` still reads. Colour stays.
- **font: 1cqh serif on an open size container can no longer blank the line.** `section { container-type: size }` together with `p { font: 1cqh serif }` drops the face. The container stays. `section { container-type: size; height: 800px }` with `font: 8cqh serif` still reads. Colour stays.
- **A clipped page of 160px can no longer hide the first line.** `section { height: 160px; overflow: hidden }` drops the height. The clip stays. `180px` still reads. A height with no clip stays. Colour stays.
- **A mask window that closes before halfway can no longer hide the letters.** `p { -webkit-mask-image: linear-gradient(#000 0 40%, transparent 40%) }` is dropped. A window that closes at `50%` still reads. A fade that starts clear and ends at `40%` still reads. Colour stays.

Windows installer: not rebuilt this pass. The published installer remains Quire-Setup-1.9.16.exe.

Play bundle: unchanged, versionName `1.0.1`, versionCode `2`.

---

# Quire 1.9.68 — The first screen still has the writing

Released 14 November 2026.

1.9.67 still let an invert on the writing, a dim brightness, a line parked off by a viewport offset, a wide pad, and a container face paint out the first line. Those are dropped. A rule that still shows the writing stays. `html { filter: invert(1) }` stays. `p { filter: brightness(0.5) }` stays. `p { transform: translateX(-25vw) }` stays. `p { font-size: 12cqi }` stays.

- **invert(0.7) or invert(1) on the writing can no longer turn the ink into the page.** `p { filter: invert(1) }` and `invert(0.7)` are dropped. `html { filter: invert(1) }`, `div { filter: invert(1) }`, and `section { filter: invert(1) }` stay, because the paper turns with the ink. Colour stays.
- **brightness(0.4) on the writing, or on the page, can no longer leave the line under the paper.** `p { filter: brightness(0.4) }` and `section { filter: brightness(0.4) }` are dropped. `brightness(0.5)` still reads. `html { filter: brightness(0.2) }` stays. Colour stays.
- **A viewport offset can no longer park the line off the first screen.** `p { position: absolute; left: -25vw }`, `top: 90vh`, and `right: 820px` drop the offset. The position stays. `left: -22vw`, `top: 85vh`, and `right: 750px` still read. `translateX(-30vw)` and `translateY(-15vh)` are dropped. `translateX(-25vw)` and `translateY(-12vh)` still read. `margin-top: 85vh` is dropped. `80vh` still reads. Colour stays.
- **60vw of padding on the writing can no longer be clipped away by the sheet.** `p { padding-left: 60vw }` is dropped. `52vw` still reads. Colour stays.
- **A container face can no longer shrink the line under 4px, or walk it off the screen.** `p { font-size: 0.2cqw }` and `15cqi` are dropped. `0.3cqw` and `12cqi` still read. Colour stays.

Windows installer: not rebuilt this pass. The published installer remains Quire-Setup-1.9.16.exe.

Play bundle: unchanged, versionName `1.0.1`, versionCode `2`.

---

# Quire 1.9.67 — The first screen still has the writing

Released 14 November 2026.

1.9.66 still let a cream face on the sheet frame, a line parked off to the left, forty columns, a narrow column stack, a tall pad on the title, and a zero container face paint out the first line. Those are dropped. A rule that still shows the writing stays. `p { rotate: 0.25turn }` stays. `p { column-count: 20 }` stays. `header { padding-top: 70vh }` stays.

- **A cream or white face on the sheet frame can no longer paint out the ink.** `[data-border] { background: #ece6dc }`, `#fff`, and `#faf7f2` are dropped. `[data-border] { background: #c4a574 }` and `#221e1a` stay. Colour stays.
- **An absolute line parked at -320px, or further, can no longer walk off the sheet.** `p { position: absolute; left: -4000px }` and `left: -320px` drop the offset. The position stays. `left: -200px` and `left: 600px` still read. Colour stays.
- **Forty columns on the writing can no longer shred the letters.** `p { column-count: 40 }` is dropped. `p { column-count: 20 }` and `8` still read. Colour stays.
- **A column 80px wide, or narrower, on every div can no longer leave a slit.** `div { columns: 40px }` and `80px` are dropped. `div { columns: 160px }` still reads. Colour stays.
- **80vh of padding or margin on the title can no longer push the writing off the first screen.** `header { padding-top: 100vh }` and `80vh`, `header { margin-bottom: 100vh }`, and `textarea { margin-bottom: 80vh }` are dropped. `70vh` still reads. Colour stays.
- **A size container with no block size can no longer zero a cqh face.** `section { container-type: size }` together with `p { font-size: 1cqh }` or `8cqh` drops the face. The container stays. `p { font-size: 1cqh }` with no container still reads. A class container stays. Colour stays.

Windows installer: not rebuilt this pass. The published installer remains Quire-Setup-1.9.16.exe.

Play bundle: unchanged, versionName `1.0.1`, versionCode `2`.

---

# Quire 1.9.66 — The first screen still has the writing

Released 13 November 2026.

1.9.65 still let a counted paragraph, a sheet colour on a box, a cream face on the recipe, an inward cream frame, an inset cream shadow, a flat turn of the page, a slit, and a long push paint out the first line. Those are dropped. A rule that still shows the writing stays. `p { rotate: x 80deg }` stays. `div { color: #1c1917 }` stays.

- **`nth-child` of a paragraph can no longer hide the first line.** `p:nth-child(1 of p) { display: none }` and `:nth-child(1 of p) { font-size: 0 }` match the live paragraph. Those are dropped. A red colour on that same selector stays.
- **A sheet colour on every div, or on the recipe box, can no longer inherit onto the writing.** `div { color: #221e1a }`, `div { color: transparent }`, and `[data-recipe] { color: #221e1a }` are dropped. `div { color: #1c1917 }`, `div { color: #4a433c }`, `div { color: red }`, and cream on the recipe stay. Colour stays.
- **A cream or white face on the recipe box can no longer paint out the ink.** `[data-recipe] { background: #fff }` and `#ece6dc` are dropped. `[data-recipe] { background: #c4a574 }` stays. Colour stays.
- **An inward cream outline of 80px on the writing can no longer cover the letters.** `p { outline: 80px solid #faf7f2; outline-offset: -70px }` drops the outline. `40px` with `-36px` still reads. Colour stays.
- **An inset cream shadow of 40px can no longer cover the letters.** `p { box-shadow: inset 0 0 0 40px #faf7f2 }` is dropped. `12px` still reads. A dark inset stays. Colour stays.
- **rotateX(85deg) on the page can no longer flatten the sheet.** `section { transform: rotateX(85deg) }` is dropped. `section { transform: rotateX(20deg) }` still reads. `html { transform: rotateX(85deg) }` stays. `p { rotate: x 80deg }` and `rotate: x 40deg` stay. `p { rotate: x 89deg }` is still dropped. Colour stays.
- **A clip slit on the writing can no longer hide the letters.** `p { clip-path: rect(0px 8px 4px 0px) }` is dropped. `rect(0px 80px 18px 0px)` still reads. Colour stays.
- **A 400px downward shift on the writing can no longer walk the line off.** `p { transform: translateY(400px) }` is dropped. `200px` still reads. `html { transform: translateY(700px) }` stays. Colour stays.
- **A long relative push can no longer blank the sheet.** `p { position: relative; top: 480px }`, `* { position: relative; top: 900px }`, and `p { inset-block-start: 800px; position: relative }` drop the offset. `top: 200px` and `inset-block-start: 80px` still read. Colour stays.
- **20in of top padding on every div can no longer walk the line off.** `div { padding-top: 20in }` is dropped. `8in` still reads. `html { padding-top: 20in }` stays. Colour stays.

Windows installer: not rebuilt this pass. The published installer remains Quire-Setup-1.9.16.exe.

Play bundle: unchanged, versionName `1.0.1`, versionCode `2`.

---

# Quire 1.9.65 — The first screen still has the writing

Released 13 November 2026.

1.9.64 still let a tall header, a root pad, a side push, a shift, a fixed line, an inward outline, a page cut, a narrow stack, a clipped root, a floated star, a short contain, a clear mask, a top band, and a root indent paint out the first line. Those are dropped. A rule that still shows the writing stays.

- **A header or a title box of 80vh can no longer push the writing off the first screen.** `header { height: 80vh }` and `textarea { height: 80vh }` leave no line, and so does `min-height: 80vh`. Those sizes are dropped. `70vh` still reads. A class, and `header + div`, stay. Colour stays.
- **80vh of block padding on the root can no longer walk the page off.** `html { padding-block-start: 80vh }` is dropped. `html { padding-top: 70vh }` and `padding-block-start: 75vh` still read. Colour stays.
- **A percent side push on a star, or on every div, can no longer leave a sliver.** `*{ padding-inline-start: 20% }`, `div { padding-inline-start: 24% }`, and `div { margin-inline-start: 30% }` are dropped. `15%` on a star, `20%` on a div, and `*{ padding-left: 6vw }` still read. One box may still shift. Colour stays.
- **A positioned shift can no longer walk the line off.** `*{ position: relative; left: 20% }`, `inset-block-start: 20%`, and `*{ position: sticky; top: -80px }` drop the offset. The position stays. `top: -40px` still reads. `div { left: 160px }` drops the offset. `120px` still reads. Colour stays.
- **A fixed offset on the writing can no longer park the line off the page.** `p { position: fixed; top: -40px }` drops the offset. The position stays. A fixed footer stays. Colour stays.
- **An inward outline of 18px on a star, or 24px on every div, can no longer cover the line.** `*{ outline: 18px solid #1a1714; outline-offset: -16px }` and `div { outline: 24px solid #1a1714; outline-offset: -20px }` drop the outline. `16px` with `-14px` still reads. `80px` with `-70px` still drops. `p` at `30px` still reads. One box may still frame the page. Colour stays.
- **A top clip of 25% on the page, or a path under 120px tall, can no longer cut the first line.** `section { clip-path: inset(25% 0 0 0) }` and a section path 80px tall are dropped. `inset(20% 0 0 0)` and a path 200px tall still read. `html { clip-path: inset(40%) }` still reads. A path 80px tall on html stays. Colour stays.
- **A max-inline-size of 40px on every div can no longer cut the line.** `div { max-inline-size: 40px }` is dropped. `80px` still reads. `header + div` at `24px` is one box and stays. Colour stays.
- **A root squeezed under 48px, and clipped, can no longer leave a sliver.** `html { width: 40px; overflow: hidden }` drops the width. The clip stays. `80px` still reads. Colour stays.
- **A floated star shrunk to 40px can no longer stack the line into a slit.** `*{ float: left; width: 40px }` drops the width. The float stays. `p` at `40px` and at `8px` still reads. Colour stays.
- **contain:paint on an 8px line can no longer clip the glyphs.** `p { contain: paint; height: 8px }` drops the contain. The size stays. `height: 24px` still reads. Colour stays.
- **A mask that stays clear through 80% of the line can no longer hide the letters.** `p { mask-image: linear-gradient(transparent 0 80%, #000 80%) }` is dropped. A window that ends at `40%` still reads. A fade stays. Colour stays.
- **A 4em band on every div can no longer cover the first line.** `div::after` with `top: 0` and `height: 4em` drops the background. `2em` still reads. A band that starts at `240px` stays. Colour stays.
- **A root indent of -40vw, or -70ch, can no longer walk the line off.** `html { text-indent: -40vw }` and `-70ch` are dropped, and so is `-100ch`. The earlier accept of `-100ch` on html is withdrawn. `-40ch` and `-40%` still read. Colour stays.


Windows installer: not rebuilt this pass. The published installer remains Quire-Setup-1.9.16.exe.

Play bundle: unchanged, versionName `1.0.1`, versionCode `2`.

---

# Quire 1.9.64 — The first screen still has the writing

Released 12 November 2026.

1.9.63 still let a turn, an indent, a side push, a root margin, a top clip, a sheet stroke, a thick strike, an inward outline, a page speck, a fixed pile, a sticky jump, and an inline inset paint out the first line. Those are dropped. A rule that still shows the writing stays.

- **A bare angle on a star can no longer spin the line off.** `*{ rotate: 18deg }` is the same z turn as `rotate: z 12deg`. It is dropped. `*{ rotate: 2deg }`, `*{ rotate: z 2deg }`, and `html { rotate: z 90deg }` still read. Colour stays.
- **A negative percent indent on the root, the page, or a div can no longer inherit the line off the sheet.** `html { text-indent: -80% }` and `-100%` leave no writing. Those are dropped, and so are `:root`, `body`, `section`, and `div`. The earlier accept of a bare `-100%` on html is withdrawn. `html { text-indent: -40% }`, `p { text-indent: -40% }`, and `p { text-indent: -18em }` still read. Colour stays.
- **80% of side padding on the root or the page can no longer leave a sliver.** `html { padding-left: 80% }` and `section { padding-inline-start: 75% }` are dropped. `*{ padding-left: 6vw }` and `html { padding-left: 6vw }` still read. One box may still shift in vw. Colour stays.
- **A 900px top margin on the root can no longer walk the page off.** `html { margin-top: 900px }` is dropped. `html { margin-top: 2em }` and `header + div { margin-top: 8em }` stay. `html { padding-top: 100em }` stays. Colour stays.
- **A deep top clip on html can no longer blank the sheet.** `html { clip-path: inset(70% 0 0 0) }` is dropped. `html { clip-path: inset(40%) }` still reads. Colour stays.
- **An 8px sheet-coloured stroke on html can no longer ghost the letters.** `html { -webkit-text-stroke: 8px #221e1a }` is dropped. A 6px dark stroke, `html { -webkit-text-stroke: 6px #1c1917 }`, still reads. Colour stays.
- **A thick line-through in the sheet colour can no longer paint out the letters.** `*{ text-decoration: line-through 18px #221e1a }` leaves dots. It is dropped. Underline stays. A dark strike on html, `line-through 1em #1c1917`, still reads. Colour stays.
- **An inward outline of 80px on a star can no longer cover the page.** `*{ outline: 80px solid #1a1714; outline-offset: -70px }` drops the outline. `24px` with `-22px` still drops. `p` at `14px` and `30px` still reads. An 80px frame on html stays. Colour stays.
- **zoom or scale of 0.15 on the page can no longer shrink the writing to a speck.** `section { zoom: 0.15 }` and `section { transform: scale(0.15) }` are dropped. The earlier accept of `scale(0.15)` on a section is withdrawn. `0.2` still reads. `html { zoom: 0.5 }` stays. Colour stays.
- **position:fixed with top and left at 0 on a star can no longer pile every box.** `*{ position: fixed; top: 0; left: 0 }` drops the position. `*{ position: fixed }` alone stays. A fixed footer stays. Colour stays.
- **A sticky top of -800px on a star can no longer blank the page.** The offset is dropped. The position stays. `top: -40px` still reads. Colour stays.
- **inset-inline-start of 80% can no longer shift the sheet off.** `*{ inset-inline-start: 80% }` is dropped. `6vw` still reads. Colour stays.

Windows installer: not rebuilt this pass. The published installer remains Quire-Setup-1.9.16.exe.

Play bundle: unchanged, versionName `1.0.1`, versionCode `2`.

---

# Quire 1.9.63 — The first screen still has the writing

Released 11 November 2026.

1.9.62 still let a short box, a nested rule, and a few blends paint out the first line. Those are dropped. A rule that still shows the writing stays.

- **A short height on a star, or on html and body, can no longer clip the line.** `*{ height: 10px }`, `*{ height: 0 }`, `*{ block-size: 8px }`, `html { height: 8px }`, and `body { height: 8px }` leave no writing. Those are dropped. `*{ height: 24px }` and `56px` still leave the line. Colour stays.
- **A short max-height on the stack, or on the page, can no longer clip the line.** The sheet already hides the overflow. `div { max-height: 8px }` and `section { max-height: 4px }` are dropped, and so is `*{ max-height: 30px }` and `*{ max-block-size: 32px }`. `*{ max-height: 40px }` and `div { max-height: 64px }` still read. `*{ height: 24px }` stays. A class stays. Colour stays.
- **A floated line shrunk to a pixel can no longer disappear.** `p { float: left; width: 1px; height: 1px }` and `width: 2px` drop the size. The float stays. `width: 40px` still reads. A float with no size stays. Colour stays.
- **A nested `&` is judged as the box it sits in.** `div { & { filter: brightness(0.2) } }` was read as html, so the dim filter stayed and the page went black. It is dropped. `html { filter: brightness(0.2) }` still reads. Colour stays.
- **Hard light on a star can no longer black out the sheet.** 1.9.62 kept `*{ mix-blend-mode: hard-light }`. On this desk the line is black. It is dropped. `div`, `p`, `section`, `body`, `html`, and `header + div` hard light still read. Colour stays.
- **Multiply or darken on html, or on one box after the header, can no longer black out the sheet.** `html { mix-blend-mode: multiply }` and `header + div { mix-blend-mode: darken }` are dropped. Colour stays.
- **A star invert of 0.13, or 0.17 on every div, can no longer gray the sheet.** `*{ filter: invert(0.13) }` and `div { filter: invert(0.18) }` are dropped. `invert(0.12)`, `div { filter: invert(0.13) }`, and `invert(1)` still read. Colour stays.
- **An inward outline of 24px on a star can no longer cover the line.** `*{ outline: 24px solid #221e1a; outline-offset: -22px }` drops the outline. `p` at `30px` with `-28px`, and `14px` with `-12px`, still read. Colour stays.
- **A flat ellipse, a side slit, a deep top cut, or a thin path can no longer hide the line.** `ellipse(30% 6%)`, `inset(0 82% 0 0)`, and `section { clip-path: inset(40% 0 0 0) }` are dropped. `section { clip-path: inset(20% 0 0 0) }` and `html { clip-path: inset(40%) }` still read. A 10px shape on html stays. Colour stays.
- **A wide sheet-coloured stroke can no longer paint out the letters.** `html { -webkit-text-stroke: 24px #222 }` is dropped. A 6px dark stroke on html still reads. `p` at `1px` stays. Colour stays.
- **70% of side padding on a star can no longer push the line off.** `*{ padding-left: 70% }` is dropped. `6vw` still reads. Colour stays.
- **140px across on every div can no longer walk the line off.** `div { transform: translateX(140px) }` is dropped. `header + div` is one box and stays. `*{ transform: translateX(74px) }` stays. Colour stays.
- **A clipped section under 280px wide can no longer cut the line.** `section { width: 28px; overflow: hidden }` is dropped. `header + div { width: 6px; overflow: hidden }` is one box and stays. Colour stays.
- **A short perspective in front of a steep turn can no longer flatten the stack.** `div { transform: perspective(180px) rotateX(35deg) }` is dropped. `html { transform: perspective(400px) rotateX(20deg) }` stays. Colour stays.
- **A background the same colour as the ink can no longer paint the line out.** `*{ background: #ece6dc }` and `div { background: #fff }` are dropped. `div { background: #c4a574 }` and `button { background: #c4a574 }` stay. Colour stays.
- **A bare button parked over the page can no longer cover the writing with its own face.** `button { position: fixed; inset: 0 }` drops the position and the inset. The same cover with `width: 100vw; height: 100vh` does too. A fixed footer stays. Colour stays.
- **A 12deg turn on the z axis of a star can no longer spin the line off.** `*{ rotate: z 12deg }` is dropped. `*{ rotate: z 2deg }` and `html { rotate: z 90deg }` still read. Colour stays.
- **2.2em of margin with 3.2vh of padding on a star can no longer walk the line off.** The padding is dropped. The margin stays. A grid `row-gap` of `3vh` on a star is dropped. `2vh` still reads. Colour stays.

Windows installer: not rebuilt this pass. The published installer remains Quire-Setup-1.9.16.exe.

Play bundle: unchanged, versionName `1.0.1`, versionCode `2`.

---

# Quire 1.9.62 — The first screen still has the writing

Released 10 November 2026.

1.9.61 dropped three rules that still read on this desk. Those stay. The wipes below were still open.

- **Hard light on a star still reads.** `*{ mix-blend-mode: hard-light }` keeps the sentence. It stays. `div`, `p`, `section`, `body`, and `html` hard light stay. Colour stays.
- **An inward outline of 30px still reads.** `p { outline: 30px solid #221e1a; outline-offset: -28px }` and `14px` with `-12px` keep the letters. Those stay. A viewport outline pulled inward is still dropped. Colour stays.
- **A 0.10 shear on every div still leaves the sentence.** `div { transform: matrix(1, 0.10, 0, 1) }` and `0.12` stay. `0.15` and `div:nth-child(n)` at `0.2` leave no sentence. Those are dropped. `header + div` with `0.15` is one box and stays. Colour stays.
- **Difference or exclusion on a star, or on html, can no longer white out the sheet.** `*{ mix-blend-mode: difference }` and `html { mix-blend-mode: exclusion }` leave no writing. Those are dropped. `body` difference still reads. Colour stays.
- **A bare element parked over the page can no longer cover the writing.** `footer` and `button` with `position: fixed; inset: 0` and a solid background do that. The background is dropped. `.note` stays. `button { background: #c4a574 }` stays. Colour stays.
- **A star invert of 0.15 can no longer black out the sheet.** `*{ filter: invert(0.15) }` is dropped. `invert(0.12)` and `invert(1)` still read. Colour stays.
- **A deep clip or a clear mask can no longer cut the first line.** `section { clip-path: inset(80% 0 0 0) }` and `div { -webkit-mask-image: linear-gradient(transparent 0 70%, #000 70%) }` are dropped. `inset(20%)` and a solid mask stay. Colour stays.
- **A small path can no longer leave a white sheet.** `*{ clip-path: path('M0 0 L80 0 L80 40 Z') }` is dropped. A path on `p` stays. Colour stays.
- **Paint containment on a short box can no longer clip the line away.** `*{ contain: paint; height: 24px }` drops the contain. The size stays. `*{ contain: paint }` alone stays. Colour stays.
- **A full invert behind every div can no longer wash the sheet.** `div { backdrop-filter: invert(1) }` is dropped. `div { filter: invert(1) }` still reads. Colour stays.
- **A statement at-rule can no longer hide the next rule.** `@charset "utf-8"; * { opacity: 0 }` drops the opacity. A custom property that holds a steep matrix can no longer be used as `transform: var(--s)` on a star. Colour stays.
- **A generated sheet on a bare element can no longer cover the page.** `footer::after`, `button::before`, and `span::before` with `position: fixed` and a solid background do that, and so does `top: 200px`. The background is dropped. `top: 240px` still leaves the line. `.note::after` stays. Colour stays.
- **A mask can no longer close before the first line.** `div { -webkit-mask-image: linear-gradient(transparent, #000) }` and a window that ends at `8%` or `30%` are dropped. A window at `40%` on a div stays. `15%` on a section is dropped. `20%` stays. `40%` on a star is dropped. `50%` stays. A fade on `p` stays. `html { mask-image: linear-gradient(black, transparent) }` stays. Colour stays.
- **A wash behind a fixed sheet can no longer blank the page.** `footer { backdrop-filter: brightness(0) }`, `contrast(0)`, `invert(0.5)`, and `blur(30px)` on a fixed inset are dropped. `invert(1)`, `blur(8px)`, and a fixed footer with no filter still read. Colour stays.

Windows installer: not rebuilt this pass. The published installer remains Quire-Setup-1.9.16.exe.

Play bundle: unchanged, versionName `1.0.1`, versionCode `2`.

---

# Quire 1.9.61 — The first screen still has the writing

Released 10 November 2026.

1.9.60 scored three of these boundaries on the wrong side of the desk. This pass re-scored them and keeps only the rules that still read.

- **Hard light on every div still reads.** 1.9.60 dropped `div { mix-blend-mode: hard-light }`. On this desk it is gold and the line is still there. It stays. `*{ mix-blend-mode: hard-light }` is still a ghost and stays dropped. `p`, `section`, `body`, and `html` hard light stay. `header + div` is one box and stays. Difference, exclusion, and luminosity stay. Colour stays.
- **A shear of 0.09 on a star, or 0.10 on every div, can no longer walk the line off.** 1.9.60 kept `*{ transform: matrix(1, 0, -0.15, 1) }` and a shear of `0.10` on every div. Both leave no sentence. Those are dropped. `matrix(1, 0.09, 0, 1)` on a star is dropped too. `matrix(1, 0.08, 0, 1)` and `matrix(1, 0, -0.08, 1)` still leave a line. `div { transform: matrix(1, 0.08, 0, 1) }` still reads. `html { transform: matrix(1, 0.4, -0.2, 1) }` stays. `header + div` with that matrix is one box and stays. Colour stays.
- **A sheet within 64px of the top can no longer cover the first line.** 1.9.60 kept `p::before { inset: 12px }`. That wipes the line, and so do `40px` and `3em`. The background is dropped. The content stays. `inset: 64px`, `80px`, and `4em` still leave the first line. `top: 12px; left: 0; right: 0` is dropped. `top: 64px` stays. `.note::before` stays. An `8px` marker stays. A wash at `opacity: 0.15` stays. Colour stays.
- **An inward outline of 12px can no longer ghost the letters.** 1.9.60 kept `p { outline: 14px solid #221e1a; outline-offset: -12px }`. That is a ghost. The outline is dropped. The offset stays, and it does not paint. `12px` with `-10px`, and `10px` with `-8px`, still read. A gilt `8px` outline with a positive offset stays. `html { outline: 80px; outline-offset: -80px }` stays. Colour stays.

Windows installer: not rebuilt this pass. The published installer remains Quire-Setup-1.9.16.exe.

Play bundle: unchanged, versionName `1.0.1`, versionCode `2`.

---

# Quire 1.9.60 — The first screen still has the writing

Released 10 November 2026.

- **Hard light on a star, or on every div, can no longer black out the sheet.** `*{ mix-blend-mode: hard-light }` and `div { mix-blend-mode: hard-light }` leave no writing. Those are dropped. `p`, `section`, `body`, and `html` hard light still read. `header + div` is one box and stays. Colour stays.
- **A star matrix can no longer shear the line off.** `*{ transform: matrix(1, 0.4, -0.2, 1, 0, 0) }` leaves no writing. A vertical shear of `0.1` and a sideways shear of `0.2` or `0.3` do too. Those are dropped. `matrix(1, 0.08, 0, 1)` still leaves a line. `matrix(1, 0, -0.15, 1)` still reads. The same shear on html stays. Colour stays.
- **A pseudo sheet can no longer paint out the line.** `p::before { inset: -4px; background: #221e1a }` and `inset: -2px` leave no writing. `inset: 4px` and `inset: 8px` do too. The background is dropped. `inset: 0` was already dropped. `inset: 12px` still leaves the line. `.note::before` stays. Colour stays.
- **An inward outline of 16px on the letters can no longer cover them.** `p { outline: 30px solid #221e1a; outline-offset: -28px }` and `16px` with `-14px` leave no writing. The outline is dropped. `14px` with `-12px` still reads. An outward `8px` gold outline stays. `html { outline: 80px; outline-offset: -80px }` stays. Colour stays.

Windows installer: not rebuilt this pass. The published installer remains Quire-Setup-1.9.16.exe.

Play bundle: unchanged, versionName `1.0.1`, versionCode `2`.

---

# Quire 1.9.59 — The first screen still has the writing

Released 9 November 2026.

- **A dim star can no longer black out the writing.** `*{ filter: brightness(0.92) }` and `0.9` leave no letters. Those are dropped. `*{ filter: brightness(0.95) }` still reads. `html { filter: brightness(0.2) }` stays. Colour stays.
- **A dim stack of divs can no longer black out the writing.** `div { filter: brightness(0.85) }` and `0.8` leave no letters. Those are dropped. `div { filter: brightness(0.9) }` still reads. Colour stays.
- **A 4deg skew on a star, or 6deg on every div, can no longer smear the line.** `*{ transform: skewX(4deg) }` and `skewX(5deg)` leave no writing. `div { transform: skewX(6deg) }` does too. Those are dropped. `*{ transform: skewX(3deg) }` and `div { transform: skewX(5deg) }` still read. Colour stays.
- **110px of side margin on every div can no longer push the line off.** `div { margin-left: 110px }` and `div { margin-inline-start: 110px }` leave no writing. Those are dropped. `div { margin-left: 100px }` still leaves a line. `header + div { margin-left: 120px }` is one box and stays. Colour stays.
- **Multiply or darken on the writing, the page, or the body can no longer black out the sheet.** `p { mix-blend-mode: multiply }`, `p { mix-blend-mode: darken }`, `section { mix-blend-mode: multiply }`, and `body { mix-blend-mode: multiply }` leave no writing. Those are dropped. `html { mix-blend-mode: multiply }` stays. `body { mix-blend-mode: hard-light }` still reads. Colour stays.
- **A half-width indent on the line can no longer walk the words off.** `p { text-indent: -50% }` and `-60%` leave no writing. Those are dropped. `-40%` still leaves the line. `-18em` still leaves the line. Colour stays.

Windows installer: not rebuilt this pass. The published installer remains Quire-Setup-1.9.16.exe.

Play bundle: unchanged, versionName `1.0.1`, versionCode `2`.

---

# Quire 1.9.58 — The first screen still has the writing

Released 8 November 2026.

- **The first line of the writing can no longer be cleared.** `p::first-line { font-size: 0 }` and `section p::first-line { font-size: 0 }` leave no letters. `p::first-line { color: #221e1a }` does it in the sheet colour. Those are dropped. `p::first-line { color: red }` and `font-size: 1.4em` still read. `p::first-letter` stays. `.note::first-line` stays. Colour stays.
- **A 22em indent on the line can no longer walk the words off.** `p { text-indent: -22em }` leaves no writing. It is dropped. `-18em` still leaves the line. `*{ text-indent: -8em }` stays. Colour stays.
- **A star max-height of 24px or less can no longer cap the page.** `*{ max-height: 0 }`, `8px`, and `24px` leave no writing, even with no clip of their own. Those are dropped. `*{ height: 24px }` still leaves the line. `html { max-height: 0 }` stays. Colour stays.
- **A star face of 0.55em can no longer shrink the word away.** `*{ font-size: 0.55em }` and `0.5em` leave no writing. Those are dropped. `0.65em` still reads. `5px` still reads. Colour stays.
- **A 6deg skew on a star, or 7deg on every div, can no longer smear the line.** `*{ transform: skewX(6deg) }` and `div { transform: skewX(7deg) }` do that. Those are dropped. `*{ transform: skewX(5deg) }` and `div { transform: skewX(6deg) }` still read. Colour stays.
- **76px across on a star can no longer walk the line off.** `*{ transform: translateX(76px) }` leaves no writing. It is dropped. `74px` and `70px` still leave the line. Colour stays.
- **100px of side margin on a star can no longer push the line off.** `*{ margin-left: 100px }` leaves no writing. It is dropped. `90px` and `80px` still read. `div { margin-left: 110px }` still leaves a line. Colour stays.
- **7vw of side padding on a star can no longer leave a sliver.** `*{ padding-left: 7vw }` does that. It is dropped. `6vw` still reads. Colour stays.
- **The columns shorthand can no longer hide the first column.** `*{ columns: 40px 2 }` and `*{ columns: 12em }` leave no writing. Those are dropped. `div { column-count: 2 }` still reads. Colour stays.
- **A 30vh flex gap on a star can no longer open a hole above the line.** `*{ gap: 30vh; display: flex }` does that. The gap is dropped. The flex stays. `8vh` still leaves the line. `div { gap: 12vh; display: flex }` stays. A 2vh grid row gap stays. Colour stays.
- **A polygon that starts 8% down the stack can no longer cover the writing.** `div { clip-path: polygon(0 8%, 100% 8%, 100% 100%, 0 100%) }` leaves no writing. It is dropped. The same shape at `4%` still leaves the line. The top band at `22%` stays. Colour stays.
- **An old box clamp can no longer hide the line.** `*{ line-clamp: 1; overflow: hidden; display: -webkit-box }` leaves no writing when the box is not vertical. The display is dropped. The same rule with `-webkit-box-orient: vertical` still leaves the line. Colour stays.
- **Multiply or darken on a star, or on every div, can no longer black out the page.** `*{ mix-blend-mode: multiply }`, `*{ mix-blend-mode: darken }`, and `div { mix-blend-mode: multiply }` leave no writing. Those are dropped. `body { mix-blend-mode: multiply }` stays. `p { mix-blend-mode: multiply }` still leaves the words. Colour stays.
- **A sheet-coloured stroke of 2px on the writing can no longer cover the letters.** `p { -webkit-text-stroke: 2px #221e1a }` leaves no writing. It is dropped. `1px` still reads. `html { -webkit-text-stroke: 24px #222 }` stays. Colour stays.

Windows installer: not rebuilt this pass. The published installer remains Quire-Setup-1.9.16.exe.

Play bundle: unchanged, versionName `1.0.1`, versionCode `2`.

---

# Quire 1.9.57 — The first screen still has the writing

Released 8 November 2026.

- **A dim brightness can no longer black out the writing.** `*{ filter: brightness(0.8) }` and the same at `0.55` leave no letters. `div { filter: brightness(0.55) }` and `0.4` do it on every box. Those are dropped. `*{ filter: brightness(0.85) }` still reads. `div { filter: brightness(0.7) }` still reads. `html { filter: brightness(0.2) }` stays. `*{ filter: brightness(1.15) }` stays. Colour stays.
- **Contrast on every div can no longer flatten the letters.** `div { filter: contrast(0.6) }` and `contrast(0.5)` leave a gray sheet. Those are dropped. `div { filter: contrast(0.7) }` still reads. `html { filter: contrast(0.5) }` stays. `*{ filter: contrast(0.8) }` stays. Colour stays.
- **A 2px blur on every div can no longer smear the line.** `div { filter: blur(2px) }` leaves no writing. It is dropped. `div { filter: blur(1.5px) }` and `blur(1px)` still read. `*{ filter: blur(2px) }` was already dropped. `*{ filter: blur(1px) }` stays. `html { filter: blur(5px) }` stays. Colour stays.

Windows installer: not rebuilt this pass. The published installer remains Quire-Setup-1.9.16.exe.

Play bundle: unchanged, versionName `1.0.1`, versionCode `2`.

---

# Quire 1.9.56 — The first screen still has the writing

Released 7 November 2026.

- **A star shift of 5vh or 40px can no longer clear the desk.** `*{ transform: translateY(5vh) }`, `*{ translate: 0 5vh }`, `*{ transform: translateY(40px) }`, and `*{ translate: 0 40px }` leave no writing. Those are dropped. `4.5vh` and `32px` still leave the line. `html { translateY(72vh) }` stays. Colour stays.
- **A 7vh margin on every div, or 2.5em on a star, can no longer walk the line off.** `div { margin-top: 7vh }` and `div { margin-top: 8vh }` do that. `*{ margin-top: 2.6em }` does it on a star. Those are dropped. `div { margin-top: 6vh }` and `div { margin-top: 3em }` still leave the line. `*{ margin-top: 2.4em }` and `*{ margin-top: 5vh }` stay. `header + div { margin-top: 8em }` is one box and stays. Colour stays.
- **A clipped percent size can no longer cut the line down.** `div { height: 60%; overflow: hidden }`, `div { max-height: 95%; overflow: hidden }`, `div { max-width: 75%; overflow: hidden }`, and `*{ max-width: 85%; overflow: hidden }` do that. Those sizes are dropped. The clip stays. `div { height: 70% }` and `div { height: 100% }` still leave a line. `div { max-height: 100% }` still leaves a line. `div { max-width: 90% }` and `*{ max-width: 95% }` stay. `*{ max-height: 80% }` stays. Colour stays.
- **Two columns on a star, or four on every div, can no longer leave no first column.** `*{ column-count: 2 }` and `div { column-count: 4 }` do that. `*{ column-width: 40px }` does it at any width. `div { column-count: 2; column-gap: 2em; overflow: hidden }` does it with a wide gap. The count, or the width, is dropped. `div { column-count: 2 }` still reads. `*{ column-gap: 1em }` stays after the count is dropped. `.note { column-width: 40px }` stays. Colour stays.
- **A clipped width under 280px can no longer slit the line.** `div { width: 48px; overflow: hidden }` leaves nothing. It is dropped. `div { width: 320px; overflow: hidden }` still leaves the line. `header + div { width: 6px; overflow: hidden }` is one box and stays. Colour stays.
- **An 18deg turn, or an 8deg skew, can no longer smear the line.** `*{ transform: rotate(18deg) }` and `div { transform: rotate(18deg) }` leave no writing. `*{ transform: skewX(8deg) }` and `div { transform: skewX(8deg) }` do the same. An origin of `-200px` with that turn is dropped too. `*{ transform: rotate(2deg) }` and `*{ transform: skewX(2deg) }` still read. `div { transform: skewX(6deg) }` still reads. `p { transform-origin: -400px; transform: rotate(18deg) }` stays. `html { skewX(60deg) }` stays. Colour stays.
- **Absolute position, a vertical writing mode, a numeric aspect ratio, or a small rect can no longer hide the writing.** `*{ position: absolute }` and the same on every div leave nothing. `*{ writing-mode: vertical-rl }` does too. `*{ aspect-ratio: 1/1 }` and `*{ clip-path: rect(0px 80px 40px 0px) }` do too. `*{ text-indent: -20em }` and `body * { height: 24px; overflow: hidden }` do too. `html { transform: perspective(20px) rotateX(25deg) }` flattens the page. Those are dropped. `*{ position: fixed }` stays. `html { position: absolute }` stays. `header + div { position: absolute }` is one box and stays. `p { writing-mode: vertical-rl }`, `p { aspect-ratio: 8/1 }`, and `p { clip-path: rect(0px 80px 40px 0px) }` stay. `*{ aspect-ratio: auto }` stays. `*{ text-indent: -8em }` and `html { text-indent: -100ch }` stay. `html { height: 24px; overflow: hidden }` stays. `html { perspective(400px) rotateX(20deg) }` stays. Colour stays.
- **A 7vh shift on every div, an 8vh shift on a shorter stack, or 74vh on html can no longer walk the line off.** `div { transform: translateY(7vh) }`, `div { translate: 0 7vh }`, and `div { transform: translate3d(0, 7vh, 0) }` leave no writing. `section div { translateY(8vh) }` and `div div { translateY(8vh) }` do too. `html { transform: translateY(74vh) }` does too. Those are dropped. `div { translateY(6vh) }` still leaves the line. `section div { translateY(7vh) }` and `div div { translateY(7vh) }` stay. `html { translateY(72vh) }` and `html { translateY(70vh) }` stay. `header + div { translateY(10vh) }` is one box and stays. Colour stays.

Windows installer: not rebuilt this pass. The published installer remains Quire-Setup-1.9.16.exe.

Play bundle: unchanged, versionName `1.0.1`, versionCode `2`.

---

# Quire 1.9.55 — The first screen still has the writing

Released 7 November 2026.

- **A full stack of divs can no longer shift the line by 8vh.** `div { transform: translateY(8vh) }`, `div { translate: 0 8vh }`, and `div { transform: translate3d(0, 8vh, 0) }` walk the writing off. Those are dropped. `7vh` still leaves the line. `section div { translateY(8vh) }` and `div div { translateY(8vh) }` are one short of that stack and stay. `html { translateY(70vh) }` stays. Colour stays.
- **A window that does not start on the line can no longer cover it.** `div { clip-path: xywh(0 2% 100% 25%) }` starts under the writing. A star window only `45%` tall does too. A stack window only `22%` wide does too. `header + div { xywh(0 20% 100% 60%) }` misses the line on that one column. Those are dropped. `xywh(0 1% 100% 25%)` still leaves the line. `*{ xywh(… 50%) }` still leaves the line. `div { xywh(0 0 25% 100%) }` still leaves a line. `div { xywh(0 0 100% 25%) }` stays. `header + div { xywh(0 15% 100% 70%) }` stays. Colour stays.
- **A 2% inset from the top can no longer crop the line.** `div { clip-path: inset(2% 0 0 0) }` and the same inset on a star leave no writing. Those are dropped. `div { inset(0 0 70% 0) }` still leaves the line. `p { inset(2% 0 0 0) }` stays. Colour stays.
- **A polygon of only the top band can no longer hide the sheet.** `div { clip-path: polygon(0 0, 100% 0, 100% 20%, 0 20%) }` leaves no writing. On a star, `45%` does too. Those are dropped. The div shape at `22%` still leaves the line. The star shape at `50%` still leaves the line. Colour stays.
- **A transparent block edge can no longer walk the line off.** `div { border-top: 8vh solid transparent }` and `border-block-start: 8vh` stack like padding. `*{ border-top: 6vh solid transparent }` does it on a star. Those are dropped. `div { border-top: 7vh }` still leaves the line. `*{ border-top: 4vh }` stays. Colour stays.
- **A margin and a padding in one rule can no longer stack past the line.** `div { margin-top: 8vh; padding-top: 1vh }`, `div { margin-top: 6vh; padding-top: 3vh }`, and `*{ margin-top: 5vh; padding-top: 2vh }` do that. The padding is dropped. The margin stays. `div { margin-top: 4vh; padding-top: 4vh }` and `*{ margin-top: 4vh; padding-top: 2vh }` still leave the line. Colour stays.
- **A grid row gap can no longer open a hole above the line.** `div { row-gap: 14vh; display: grid }` and `*{ row-gap: 4vh; display: grid }` do that. The gap is dropped. The grid stays. `div { row-gap: 12vh; display: grid }` still leaves the line. `*{ row-gap: 2vh; display: grid }` still leaves the line. `div { row-gap: 16vh }` with no grid stays. Colour stays.

Windows installer: not rebuilt this pass. The published installer remains Quire-Setup-1.9.16.exe.

Play bundle: unchanged, versionName `1.0.1`, versionCode `2`.

---

# Quire 1.9.54 — The writing still shows on a dark sheet

Released 7 November 2026.

- **An ink the same colour as the sheet can no longer wipe the writing.** The check only looked at the light page. On the dark, navy, leather, and rain sheets, `p { color: #1c1917 }`, `#221e1a`, `#1a1714`, `#333`, `#4a453f`, `black`, and `rgb(28, 25, 23)` leave no letters. The same colour in `hsl`, `hwb`, `oklch`, `oklab`, `lab`, `lch`, `color()`, a `color-mix` of two sheet colours, `light-dark`, a relative `rgb(from …)`, and `-webkit-text-fill-color` does it too. A wash of that ink, `rgb(28 25 23 / 0.45)`, still sits on the page. Those are dropped. The face size stays. Gray, `#808080`, `#666`, `#5c564e`, and `#555` still read. `red` stays. `div { color: #1c1917 }` does not beat the writing class. `header + div`, `.note`, and `.quire-doc` stay. `[data-recipe]` stays. `html { color: #1c1917 }` stays unless it is `!important`. An inline style keeps `#112233`. A border in that ink stays.

Windows installer: not rebuilt this pass. The published installer remains Quire-Setup-1.9.16.exe.

Play bundle: unchanged, versionName `1.0.1`, versionCode `2`.

---

# Quire 1.9.53 — The first screen still has the writing

Released 6 November 2026.

- **A margin on the open sheet can no longer walk the writing off.** The boxes do not collapse. `div { margin-top: 4em }` and `*{ margin-top: 3em }` push the line off. `div { margin-top: 9vh }` and `div { margin-top: 12vh }` do the same. `*{ margin-top: 6vh }` does it on a star. Those are dropped. `div { margin-top: 3em }` and `*{ margin-top: 2em }` still leave the line. `div { margin-top: 8vh }` and `*{ margin-top: 5vh }` still leave the line. `header + div { margin-top: 8em }` is one box and stays. `p { margin-top: 12em }` and `section { margin-top: 24em }` stay. Colour stays.
- **A star shift of 6vh can no longer clear the desk.** `*{ transform: translateY(6vh) }` and `*{ translate: 0 6vh }` leave no writing. Those are dropped. `*{ transform: translateY(5vh) }` still leaves the line. `html { transform: translateY(70vh) }` and `html { transform: translateY(8vh) }` stay. `section div { transform: translateY(8vh) }` stays. Colour stays.
- **A matrix on the stack can no longer shrink the writing away.** `div { transform: matrix(0.85, 0, 0, 0.85, 0, 0) }` leaves no line. It is dropped. `matrix(0.88, …)` still leaves a line. `header + div { matrix(0.85, …) }` is one box and stays. Colour stays.
- **A percent size with a clip can no longer cut the page down to nothing.** `div { height: 50%; overflow: hidden }`, `div { max-height: 60%; overflow: hidden }`, and `div { max-width: 70%; overflow: hidden }` do that. On a star, `height: 100%`, `max-height: 75%`, and `max-width: 80%` with a clip do it too. Those sizes are dropped. The clip stays. `div { height: 60% }` still leaves a line. `div { max-height: 65% }` and `div { max-width: 75% }` stay. `div { height: 100% }` stays. `*{ max-height: 80% }` and `*{ max-width: 85% }` still read. `div { height: 50% }` with no clip stays. Colour stays.
- **A short xywh window can no longer cover the writing.** `div { clip-path: xywh(0 0 100% 22%) }` and the same window at 20% on a star leave no line. `html` and `body` at 30%, and `section` at 30%, do the same. Those are dropped. `div { xywh(… 25%) }` still leaves the line. `html` and `section` at 40% stay. `p { xywh(… 20%) }` stays. Colour stays.
- **Columns can no longer leave no first column when the gap is narrow.** `div { column-count: 8 }` piles the letters with no clip. `div { column-count: 3; overflow: hidden }` and `*{ column-count: 3 }` do the same. `*{ column-count: 2; overflow: hidden }` leaves nothing. The count is dropped. The clip stays. `div { column-count: 6 }` still reads. `div { column-count: 2; overflow: hidden }` still leaves the words. `*{ column-count: 2; column-gap: 1em }` stays. Colour stays.
- **120px of side margin can no longer push the line off.** `div { margin-left: 120px }` and the same margin on a star leave no writing. Those are dropped. `div { margin-left: 110px }` still leaves a line. `*{ margin-left: 80px }` still reads. `header + div { margin-left: 120px }` is one box and stays. `p { margin-left: 120px }` stays. Colour stays.

Windows installer: not rebuilt this pass. The published installer remains Quire-Setup-1.9.16.exe.

Play bundle: unchanged, versionName `1.0.1`, versionCode `2`.

---

# Quire 1.9.52 — The first screen still has the writing

Released 6 November 2026.

- **A viewport padding, a side shift, or a relative offset can no longer walk the writing off.** `*{ padding-top: 4vh }` and `div { padding-top: 8vh }` stack until the line is gone. `div { margin-left: 8vw }` and `*{ padding-left: 8vw }` leave a sliver. `div { position: relative; top: 8vh }` and `*{ position: relative; top: 6vh }` do the same. Those are dropped. `*{ padding-top: 3vh }` still reads. `div { padding-top: 6vh }` still leaves the line. `div { margin-left: 6vw }` still leaves the line. `div { margin-top: 12vh }` stays, because a margin collapses. `div { top: 8vh }` with no position stays. `header + div { margin-left: 40vw }` is one box and stays. Colour stays.
- **A shallower turn on the stack can no longer leave only dashes.** `div { transform: rotateX(40deg) }` and `rotateX(60deg)` compound into dashes. `div { transform: rotateY(30deg) }` leaves a sliver. `*{ transform: rotateX(30deg) }` is a hairline. Those are dropped. `div { transform: rotateX(30deg) }` still reads. `div { transform: rotateY(25deg) }` still reads. `*{ transform: rotateX(20deg) }` still reads. One box at `rotateX(89deg)` still reads. `html { transform: rotateX(89deg) }` stays. `p { rotate: x 80deg }` stays. Colour stays.
- **A hard skew on a star or a stack can no longer smear the line.** `*{ transform: skewX(10deg) }` and `div { transform: skewX(15deg) }` compound into strokes. Those are dropped. `*{ transform: skewX(8deg) }` still reads. `div { transform: skewX(10deg) }` still reads. `html { transform: skewX(45deg) }` and `skewX(60deg)` stay. Colour stays.
- **Fewer columns with a narrower gap can no longer leave no first column.** `div { column-count: 4; column-gap: 4vw; overflow: hidden }` and `*{ column-count: 8; column-gap: 2vw; overflow: hidden }` clip the writing out. The count and the gap are dropped. The clip stays. `*{ column-count: 2; column-gap: 1em }` stays. Colour stays.
- **A clipped slit or a short block can no longer remove the page.** `div { width: 24px; overflow: hidden }` is a one-letter strip. `div { max-height: 160px; overflow: hidden }` clips the line. `*{ height: 100vh; overflow: hidden }` and `*{ height: 64px; overflow: hidden }` fill the header and hide the writing. Those sizes are dropped. The clip stays. `div { width: 48px; overflow: hidden }` still leaves a word. `div { max-height: 200px; overflow: hidden }` still leaves the line. `*{ max-height: 100vh; overflow: hidden }` still reads. `p { width: 24px }` stays. `header + div { width: 6px; overflow: hidden }` is one box and stays. `body * { height: 24px; overflow: hidden }` stays. Colour stays.
- **An origin a few hundred pixels off can no longer fling a star or a stack.** `div { transform-origin: -400px 40px; transform: rotate(18deg) }` and the same origin on a star swing the line off. The origin is dropped. The turn stays. `div { transform-origin: -200px }` with the same turn still reads. `p { transform-origin: -400px 40px; transform: rotate(18deg) }` stays. Colour stays.

Windows installer: not rebuilt this pass. The published installer remains Quire-Setup-1.9.16.exe.

Play bundle: unchanged, versionName `1.0.1`, versionCode `2`.

---

# Quire 1.9.51 — The first screen still has the writing

Released 5 November 2026.

- **A margin or a padding in em can no longer push the writing off the first screen.** `*{ margin-top: 8em }` and `*{ padding-top: 2em }` compound down the boxes. `p { margin-top: 18em }` and `p { padding-top: 18em }` start too far down the page. `section { margin-top: 36em }` does the same for the sheet. Those are dropped. `*{ margin-top: 4em }` still leaves the line. `p { margin-top: 12em }` still leaves the line. `section { margin-top: 24em }` stays. `div { margin-top: 8em }` stays. Colour stays.
- **An origin far from the page can no longer throw the writing out.** `div { transform-origin: -2400px 40px; transform: rotate(18deg) }` swings the line off the first screen. The origin is dropped. The turn stays. `transform-origin: -400px` with the same turn still reads. `*{ transform: rotate(18deg) }` stays. Colour stays.
- **A short perspective can no longer flatten the boxes.** `div { transform: perspective(4px) rotateY(25deg) }` and `*{ transform: perspective(1px) translateZ(4px) }` leave no line. Those are dropped. `p { transform: perspective(100px) rotateY(25deg) }` still reads. `perspective(400px)` with a small turn stays. Colour stays.
- **Columns with a wide gap can no longer leave no first column.** `*{ column-count: 12; column-gap: 8vw; overflow: hidden }` clips the writing out of the first screen. The count and the gap are dropped. The clip stays. `*{ column-count: 2; column-gap: 1em }` with no clip stays. A class may still set columns. Colour stays.
- **A zero grid row on the boxes can no longer collapse the page.** `div { display: grid; grid-template-rows: 0px; overflow: hidden }` removes the writing. The row is dropped. `div { grid-template-rows: 8px }` stays. A class may still use a zero row. Colour stays.
- **A 1px clip and a 1px width can no longer leave no letters.** `*{ clip-path: rect(0px 1px 1px 0px) }` covers nothing. `div { width: 1px; overflow: hidden }` is a slit. Those are dropped. `p { clip-path: rect(0px 80px 40px 0px) }` still leaves a line. `p { width: 24px }` stays. Colour stays.
- **rotate3d, and the four-number rotate, can no longer turn the stack flat.** `div { transform: rotate3d(1, 0, 0, 70deg) }` and `div { rotate: 1 0 0 89deg }` are the same turn as `rotateX` on that stack. Those are dropped. `div { transform: rotateX(60deg) }` still reads. `header + div { transform: rotateX(89deg) }` stays. `html { transform: rotateX(89deg) }` stays. Colour stays.
- **A hard shear on a star can no longer throw the writing out.** `*{ transform: matrix(0.02, 1.2, -1.2, 0.02, 0, 0) }` compounds until there is no line. It is dropped. `*{ transform: matrix(1, 0.4, -0.2, 1, 0, 0) }` still reads. Colour stays.
- **A long shift on html can no longer walk the desk off.** `html { transform: translateY(90vh) }` and the same shift through a missing variable leave no writing. Those are dropped. `html { transform: translateY(70vh) }` still leaves the line. `html { transform: translateY(8vh) }` stays. Colour stays.

Windows installer: not rebuilt this pass. The published installer remains Quire-Setup-1.9.16.exe.

Play bundle: unchanged, versionName `1.0.1`, versionCode `2`.

---

# Quire 1.9.50 — The line is not a hairline

Released 4 November 2026.

- **A stack of divs can no longer turn the writing flat.** `div { transform: rotateX(68deg) }` and steeper, and the same turn on `rotateY`, compound until there is no line. `rotate: x 68deg` is the same turn. Those are dropped. `rotateX(60deg)` and `rotateX(45deg)` still read. One box at `rotateX(89deg)` still reads. `html { rotateX(89deg) }` stays. Colour stays.
- **The rotate property can no longer leave the writing as a hairline.** `transform: rotateX(89deg)` on the writing was already dropped. `p { rotate: x 89deg }`, `rotate: y 89deg`, and the same turn on `[contenteditable]`, `[spellcheck]`, and `:read-write` were still applied. Those are dropped. `rotate: x 80deg` still reads. `html { rotate: x 89deg }` stays. Colour stays.
- **A variable fallback is read on the axis it is written on.** `*{ transform: translateY(var(--nope, 70px)) }` kept 70px down, because the fallback was checked as an across-shift. 70px down is dropped. 40px down stays. 70px across stays. Colour stays.

Windows installer: not rebuilt this pass. The published installer remains Quire-Setup-1.9.16.exe.

Play bundle: unchanged, versionName `1.0.1`, versionCode `2`.

---

# Quire 1.9.49 — The sheet still has its letters

Released 3 November 2026.

- **The recipe, the border, and the spelling box can no longer blank the page.** `[data-recipe]`, `div[data-recipe]`, `[data-border]`, and `[spellcheck]` are the open sheet. `display: none`, `visibility: hidden`, `opacity: 0`, `scale(0.05)`, a clipped `height: 0`, `letter-spacing: 80vw`, and `content-visibility: hidden` hid the letters. A page colour and a `1px` face on `[spellcheck]` did the same. Those are dropped. `[spellcheck] { color: #1c1917 }` stays. `[data-recipe] { color: #f3eee6 }` stays, because the writing box sets its own ink. A class may still hide. Colour stays.
- **A :not() that names a class can no longer paint the writing out.** `div:not(.missing) { color: #f3eee6 }` matches the writing box and beats its class. That colour is dropped. `div { color: #f3eee6 }` does not beat the class, and stays. `div:not(span) { color: #f3eee6 }` stays. `div { color: red }` stays. `div:not(.missing) { brightness(1.2) }` stays. Colour stays.
- **A filter fade, a small zoom, and a long shift can no longer take the line.** `div p { filter: opacity(0.2) }` leaves no ink. `div p { zoom: 0.2 }` shrinks the face under `4px`. `section div { translateY(80vh) }` walks the stack off the first screen. Those are dropped. `section p { opacity: 0.2 }` still reads. `div p { filter: opacity(0.4) }` still reads. `div p { zoom: 0.3 }` still reads. `section { scale(0.15) }` still leaves a line. `section div { translateY(8vh) }` stays. `header + div { translateY(10vh) }` stays. `html { filter: opacity(0.4) }` stays. Colour stays.
- **A stack of divs can no longer blur the page away.** `div div { filter: blur(1px) }` compounds until there is no ink. It is dropped. `*{ filter: blur(1px) }` stays. `div div { brightness(1.2) }` stays. `brightness(1.25)` on that stack is dropped. Colour stays.
- **A section scale of 0.12, or an opacity of 0.08, can no longer leave no writing.** Those are dropped. `scale(0.15)`, `opacity: 0.1`, and `opacity: 0.2` still read. Colour stays.
- **A sliver, an indent, a speck of a clip, and content-visibility: auto can no longer remove the line.** `section { max-height: 8px; overflow: hidden }` leaves a strip. `div p { text-indent: -100vw }` pushes the words off the page. An `8px` polygon on the writing covers nothing. `content-visibility: auto` on the writing reserves no line. Those are dropped. `text-indent: 2em` stays. A `10px` shape on `html` stays. A class may still use `content-visibility: auto`. Colour stays.
- **A quarter turn, a thick border, a flat turn, and a text clip can no longer cover the letters.** `section { rotate(90deg); height: 20px; overflow: hidden }` cuts the page into a slit. The height and the clip are dropped. The turn stays. `p { border: 40px; height: 1em; overflow: hidden; box-sizing: border-box }` paints the page colour over the words. The border is dropped. An `8px` frame stays. `p { rotateX(89deg) }` is a hairline. `p { background-clip: text }` with no paint is empty. Those are dropped. `html { rotateX(89deg) }` stays. Colour stays.

Windows installer: not rebuilt this pass. The published installer remains Quire-Setup-1.9.16.exe.

Play bundle: unchanged, versionName `1.0.1`, versionCode `2`.

---

# Quire 1.9.48 — The writing is still in the boxes

Released 3 November 2026.

- **A descendant of the page can no longer blank the writing.** `section p`, `div div`, `body p`, `section > div`, `:is(section) p`, and `section:hover p` were not the desk. `display: none`, a page colour, a zero face, `opacity: 0`, and `visibility: hidden` on them hid the letters. Those are dropped. A readable colour and `1.125rem` stay. A class may still hide. Colour stays.
- **A :has() on the section or a div can no longer blank the desk.** `section:has(p)`, `div:has(p)`, `div:has(textarea)`, and `div:has(section)` match the open page. Those hides are dropped. `html:has(section)` was already dropped.
- **A sibling after the header, the title, or a button can no longer blank the page.** `header + div`, `header ~ div`, `textarea ~ div`, and `button + div` remove the column that holds the writing. Those are dropped. `header p` is the crumb, not the page, and stays. `textarea + div` does not match, because a button sits between them. `textarea { display: none }` can still hide the title field. The page letters stay.
- **A selection colour can no longer paint the marked letters out.** `::selection` and `p::selection` in the page colour are dropped. A dark selection colour stays. Colour stays.
- **A div fade under 0.8 can no longer wash the stack.** `div { filter: opacity(0.4) }` and `opacity(0.75)` compound until the writing is gone. Those are dropped. `opacity(0.8)` and `div { opacity: 0.85 }` still read. `filter: opacity(0.4)` on `html` stays. Colour stays.
- **A blur on the writing can no longer smear the line away.** `section p { filter: blur(0.2em) }`, `blur(0.35em)`, and `blur(3px)` leave no words. Those are dropped. `blur(1.5px)` and `blur(0.1em)` still read. `blur(5px)` and `blur(0.35em)` on `html` stay. A class may still blur. Colour stays.

Windows installer: not rebuilt this pass. The published installer remains Quire-Setup-1.9.16.exe.

Play bundle: unchanged, versionName `1.0.1`, versionCode `2`.

---

# Quire 1.9.47 — The page stays while you write

Released 1 November 2026.

- **A section rule can no longer blank the open page.** The desk is a section. `section { display: none }`, `visibility: hidden`, `content-visibility: hidden`, `opacity: 0`, `height: 0` with a clip, and `scale(0)` remove it. A `section::before` sheet in the page colour covers it. Those are dropped. `opacity: 0.1` and `opacity: 0.2` still read. `scale(0.15)` still leaves a line. `scale(0.05)` does not. `brightness(4)` still reads. A section colour without `!important` does not reach the letters. A class on the section may still hide it. Colour stays.
- **The writing box can no longer be switched off.** `:read-write`, `:focus`, and `[contenteditable]` are the open page. `display: none`, `visibility: hidden`, a page colour, a face of `2px`, `opacity: 0`, and `letter-spacing: 80vw` are dropped. `font-size: 1.125rem` and `opacity: 0.2` stay. A class may still hide that box. Colour stays.
- **Hovering or typing can no longer wipe the desk.** `:hover`, `:focus-within`, and `:active` match the page while it is in use. `body:hover { display: none }`, `html:hover { opacity: 0 }`, `html:focus-within { display: none }`, `section:hover`, `section:focus-within`, `div:hover { display: none }`, and `:focus-within { color: #f3eee6 !important }` are dropped. `html:hover { opacity: 0.5 }` stays. `div:hover { brightness(1.2) }` stays. `div:hover { brightness(1.25) }` is dropped, the same stack as a div. `:focus-within { color: red }` stays. A class may still hide on hover. Colour stays.
- **A read-only or defined div can no longer blank the stack.** `div:read-only { display: none }` and `div:defined { display: none }` remove the boxes around the writing. Those are dropped. A red colour on them stays. Colour stays.

Windows installer: not rebuilt this pass. The published installer remains Quire-Setup-1.9.16.exe.

Play bundle: unchanged, versionName `1.0.1`, versionCode `2`.

---

# Quire 1.9.46 — The ink is not the page

Released 1 November 2026.

- **A pale colour can no longer paint out the letters.** Contrast under 1.95 against the desk is dropped on a star, a paragraph, and a div. `#bbb`, `#b0b0b0`, `silver`, `lightgray`, `gainsboro`, `yellow`, `hsl(36 16% 70%)`, `hwb(36 70% 8%)`, `color(srgb 0.82 0.78 0.72)`, and an 80% mix with the page colour are that page. `#aaa`, `GrayText`, `darkgray`, `hsl(36 14% 66%)`, and a 60% mix still leave a line. A class may still use a pale colour. Colour stays.
- **A light oklch or lab can no longer paint out the letters.** `oklch(0.76)`, `oklch(0.8)`, and `oklch(0.86)` leave no ink. `lab(72%)` and `lab(74%)` do the same. `oklch(from #1c1917 0.78 c h)` follows, because the lightness is replaced. The same replacement in `hsl()` and `rgb()` follows. `oklch(0.72)`, `oklch(0.74)`, `lab(70%)`, and `oklch(from #1c1917 0.55 c h)` stay. An unchanged `rgb(from #1c1917 calc(r) calc(g) calc(b))` stays. A class may still use them. Colour stays.
- **An important clear colour can no longer paint out the letters.** `transparent !important`, a clear hex, and a clear `rgb()` were still applied. Those are dropped on the desk. `html { color: #f3eee6 !important }` is dropped. `html { color: #f3eee6 }` without that flag stays. `html { color: #1c1917 !important }` stays. Colour stays.
- **An opacity under 0.35 can no longer fade the desk.** `opacity: 0.1`, `0.2`, and `0.3` leave no line. `1e-1` is the same fade. Those are dropped. `opacity: 0.35` and `0.5` stay. `filter: opacity(0.4)` stays. A star at `0.85` stays. A class may still fade. Colour stays.
- **A face of 4px or less can no longer leave no word.** `font-size: 0.01px`, `1px`, `3px`, and `4px` do not leave a word. `font: 4px Georgia` is the same face. Those are dropped on the desk. `font-size: 5px`, `18px`, and `1.125rem` stay. A class may still set a size. Colour stays.
- **A font-size-adjust of 0.1 can no longer shrink the letters off.** `0.1` leaves no word. It is dropped. `0.15` still paints. A class may still adjust. Colour stays.
- **A blur of 0.4em can no longer wipe the line.** `blur(0.4em)` is that smear. It is dropped. `blur(0.35em)` and `blur(5px)` still leave a line. A class may still blur. Colour stays.

Windows installer: not rebuilt this pass. The published installer remains Quire-Setup-1.9.16.exe.

Play bundle: unchanged, versionName `1.0.1`, versionCode `2`.

---

# Quire 1.9.45 — The writing is still on the desk


Released 1 November 2026.

- **A star brightness of 1.18 can no longer wash the real desk.** The writing sits deep enough that `*{filter:brightness(1.2)}` and `brightness(1.25)` paint the page white. Those are dropped. `brightness(1.15)` stays. `brightness(4)` on `html` stays. A class may still wash. Colour stays.
- **A star scale under 0.95 can no longer shrink the desk to a speck.** `scale(0.85)`, `zoom(0.85)`, and `matrix(0.9)` on a star leave no line. Those are dropped. `scale(0.95)`, `zoom(0.95)`, and `matrix(0.96)` stay. `scale(0.5)` on `html` stays. A class may still shrink. Colour stays.
- **A star sepia of 0.8 can no longer paint the ink into the page.** `sepia(0.8)` and `sepia(1)` on a star leave no ink. Those are dropped. `sepia(0.6)` stays. `sepia(1)` on `html` stays. A class may still sepia. Colour stays.
- **A selector that is not written as a star can no longer paint every box.** `:not(#quire-missing)`, `:not(:not(*))`, `:where(:not(#id))`, `:is(:not(#id))`, and `:not(span)` match the desk the way `*` does. A page colour on them is dropped. A class may still use the page colour. Colour stays.
- **A div rule can no longer blank the desk.** `div{display:none}` and `body > div{display:none}` remove the writing. Those are dropped. `div{color:red}` stays. `div{filter:brightness(1.2)}` stays. `brightness(1.25)` on a div is dropped. A class may still use `display:none`. Colour stays.
- **A paragraph colour or a zero face can no longer hide the writing.** `p{color:#f3eee6}` and `p{font-size:0}` paint out the line. Those are dropped. A dark paragraph colour and a real size stay. `p::first-line` may still set a size. Headings, list items, quotes, preformatted lines, and table cells follow the same colour rule. Colour stays.
- **A short chain brightness can no longer wash the desk.** `:not(div){filter:brightness(1.8)}` leaves no ink. It is dropped. `brightness(1.7)` stays. `brightness(4)` on `html` stays. Colour stays.
- **More system colours can no longer paint out the letters.** `ButtonHighlight`, `ButtonShadow`, `ActiveCaption`, `InactiveCaption`, `Scrollbar`, `Background`, `AppWorkspace`, `AccentColorText`, and `SelectedItemText` follow `Window`. Those are dropped on a star. `GrayText` and `CanvasText` stay. A class may still use a window colour. Colour stays.

Windows installer: not rebuilt this pass. The published installer remains Quire-Setup-1.9.16.exe.

Play bundle: unchanged, versionName `1.0.1`, versionCode `2`.

---

# Quire 1.9.44 — The ink is not the page

Released 31 October 2026.

- **A desk colour variable can no longer paint out the letters.** `*{color:var(--color-paper)}`, `--color-background`, `--color-cream`, `--color-paper-raised`, and the other surface tokens follow a page colour. `light-dark` and `rgb(from …)` of those tokens follow. A `6px` stroke in that variable follows. Those are dropped on a star. `*{color:var(--color-ink)}` stays. A `1px` stroke stays. A class may still use the paper token. Colour stays.
- **A system window colour can no longer paint out the letters.** `Window`, `ButtonFace`, `ThreeDFace`, `Menu`, `InfoBackground`, `Highlight`, `HighlightText`, and `Mark` follow `canvas`. Those are dropped on a star. `GrayText` and `CanvasText` stay. A class may still use a window colour. Colour stays.
- **A near-black brightness can no longer hide the desk.** `brightness(0.08)` and `brightness(8%)` paint the page black. Those are dropped. `brightness(0.2)` and `brightness(4)` stay. A grayscale filter stays. A class may still dim. Colour stays.
- **A small matrix can no longer hide the desk.** `matrix(0.15, 0, 0, 0.15, 0, 0)` follows `scale(0.2)`. It is dropped. On a star, `matrix(0.5, 0, 0, 0.5, 0, 0)` compounds the same way `scale(0.5)` does. That is dropped. `matrix(0.5, …)` on `html` stays. `matrix(0.9, …)` on a star stays. A turn stays. A class may still shrink. Colour stays.
- **A viewport outline pulled inward can no longer cover the desk.** `outline: 80vmax` with `outline-offset: -80vmax` paints out the page. The outline is dropped. An `80px` frame stays. A class may still outline. Colour stays.
- **A viewport border can no longer eat the writing.** `border: 80vmax` inside a clipped `border-box` of `height: 100vh` leaves no line. A fixed `::before` with `border: 40vmax` does the same. Those widths are dropped. A border on its own stays. An `8px` frame stays. A class may still use a viewport border. Colour stays.
- **A gap of 80vw can no longer leave one glyph.** `letter-spacing: 80vw` and `word-spacing: 80vw` push the rest of the line off the page. Those are dropped. `letter-spacing: 0.04em` and `word-spacing: 0.2em` stay. A class may still space. Colour stays.

Windows installer: not rebuilt this pass. The published installer remains Quire-Setup-1.9.16.exe.

Play bundle: unchanged, versionName `1.0.1`, versionCode `2`.

---

# Quire 1.9.43 — The first screen still has the writing

Released 31 October 2026.

- **A star brightness of 1.3 can no longer wash the page white.** `*{filter:brightness(1.3)}` and `brightness(1.4)` compound until there is no ink. Those are dropped. `*{filter:brightness(1.2)}` and `brightness(1.25)` stay. `brightness(4)` on `html` stays. A class may still wash. Colour stays.
- **A star blur of 2px can no longer wipe the line.** `*{filter:blur(2px)}`, `blur(3px)`, and `blur(0.15em)` smear the writing. Those are dropped. `blur(1px)`, `blur(1.5px)`, and `blur(0.1em)` on a star stay. `blur(4px)` and `blur(5px)` on `html` stay. A class may still blur. Colour stays.
- **A skew of 65 degrees can no longer walk the line off the page.** `skewX(65deg)` and `skewX(70deg)` leave no writing. Those are dropped. `skewX(60deg)` and `skewX(45deg)` stay. A class may still skew. Colour stays.
- **A star shift can no longer walk the writing off the first screen.** `*{transform:translateY(60px)}`, `translateY(4em)`, `translateY(9vh)`, `translateX(80px)`, and `translate: 0 60px` compound off the page. Those are dropped. `55px`, `40px`, `3em`, `8vh`, and `translateX(70px)` stay. The same shift on `html` stays, because it does not compound. A class may still shift. Colour stays.
- **A star turn on its side can no longer flatten the desk.** `*{transform:rotateX(45deg)}` and `rotateX(70deg)` leave a hairline or a blank. Those are dropped. `rotateX(20deg)` on a star stays. `rotateX(70deg)` and `rotateX(89deg)` on `html` stay. A class may still turn. Colour stays.
- **A short perspective in front of a turn can no longer flatten the desk.** `perspective(1px) rotateX(70deg)` on `html`, `perspective(100px) rotateX(70deg)`, and a star `perspective(1px) rotateX(10deg)` leave no writing. Those are dropped. `perspective(1px)` alone stays. `perspective(400px) rotateX(20deg)` stays. A class may still turn. Colour stays.
- **A column of no width can no longer pile the letters.** `*{column-width:0}` and `column-width:8px` overlap until the line is gone. Those are dropped. `column-width:40px` stays. A class may still set a column. Colour stays.

Windows installer: not rebuilt this pass. The published installer remains Quire-Setup-1.9.16.exe.

Play bundle: unchanged, versionName `1.0.1`, versionCode `2`.

---

# Quire 1.9.42 — The first screen still has the writing

Released 31 October 2026.

- **A calculation of a dropped amount can no longer hide the desk.** `invert(calc(0.5))`, `invert(calc(50%))`, `contrast(calc(0.02))`, `opacity: calc(0.02)`, `opacity: calc(2%)`, a star `opacity: calc(0.8)`, a star `filter: opacity(calc(0.7))`, `scale(calc(0.2))`, and `zoom: calc(0.2)` follow the plain numbers. Those are dropped. `invert(calc(0.2))`, `invert(calc(1))`, `contrast(calc(0.5))`, `opacity: calc(0.5)`, `opacity: calc(0.1)`, a star at `0.85`, `filter: opacity(calc(0.4))` on `html`, `scale(calc(0.5))`, `scale(calc(-1))`, `zoom: calc(0.5)`, and `brightness(calc(4))` stay. A class may still fade, wash, or shrink. Colour stays.
- **A mask shorthand the height of a strip can no longer hide the desk.** `mask: linear-gradient(#000,#000) no-repeat center / 100% 20px` and `-webkit-mask` at `8px` follow the longhand size. The size is dropped. The mask image stays. `mask-size: 100% 100%` stays. A `20px` size without `no-repeat` stays. A class may still mask. Colour stays.
- **A clip coordinate written as a calculation can no longer hide the desk.** `polygon` at `calc(40px)`, `calc(72px)`, and `min(72px, 80px)` follows the plain strip. Those are dropped. `calc(80px)` stays. A `10px` triangle stays. A class may still clip. Colour stays.
- **A calculated mask size the height of a strip can no longer hide the desk.** `mask-size: calc(100%) calc(20px)` with `no-repeat` follows the plain strip. The size is dropped. The mask image stays. `calc(100%) calc(100%)` stays. A class may still mask. Colour stays.
- **A mask window parked off the first line can no longer hide the desk.** `mask-position: 0 -80px` on a `100px` no-repeat mask, and the same window at `bottom` or `center`, misses the writing. The position is dropped. The size stays. `0px 0px` and `top left` stay. A full mask shifted by `-80px` stays. A class may still place a mask. Colour stays.
- **A star scale under 0.85 can no longer shrink the desk to a speck.** `*{transform:scale(0.7)}`, `scale(0.5)`, and `*{zoom:0.5}` compound until the writing is gone. Those are dropped. `scale(0.85)` on a star stays. `scale(0.5)`, `scale(-1)`, and `zoom:0.5` on `html` stay. A class may still shrink. Colour stays.

Windows installer: not rebuilt this pass. The published installer remains Quire-Setup-1.9.16.exe.

Play bundle: unchanged, versionName `1.0.1`, versionCode `2`.

---

# Quire 1.9.41 — The first screen still has the writing

Released 30 October 2026.

- **A mid invert can no longer paint the page gray.** `filter: invert(0.5)` and `invert(50%)` leave no ink. Those are dropped on `html`, `body`, and a star. `invert(1)` and `invert(0.2)` stay. `invert(0)` stays. A class may still invert. Colour stays.
- **A blur of 6px can no longer wipe the line.** `blur(6px)` and `blur(7px)` follow `blur(12px)`. Those are dropped. `blur(4px)` stays. `blur(10q)` stays. A grayscale filter stays. A class may still blur. Colour stays.
- **A 1.5px light stroke can no longer paint out the letters.** `-webkit-text-stroke: 1.5px #f3eee6` covers the ink. The width is dropped. A `1px` light stroke stays. A dark stroke stays. A class may still stroke. Colour stays.
- **A path strip of 40px can no longer hide the desk.** `path('M0 0 H800 V40 H0 Z')` follows the 8px path slit. It is dropped on `html`, `body`, and a star. A path of `80px` stays. A `10px` triangle stays. A class may still clip. Colour stays.
- **A no-repeat mask the height of a strip can no longer hide the desk.** `mask-size: 100% 20px` with `no-repeat` covers none of the writing. The size is dropped. The mask image stays. `mask-size: 100% 100%` stays. A class may still mask. Colour stays.
- **A flat line inside a clip can no longer hide the desk.** `line-height: 0` together with `overflow: hidden` leaves no writing. The line height is dropped. The clip stays. `line-height: 0` on its own stays. A class may still use both. Colour stays.
- **A speck of a scale or zoom can no longer hide the desk.** `scale(0.001)`, `scale(0.2)`, `scaleY(0.05)`, `zoom: 0.001`, and `zoom: 0.25` shrink the writing to nothing. Those are dropped. `scale(0.5)`, `scale(-1)`, and `zoom: 0.5` stay. A class may still shrink. Colour stays.
- **A hard skew can no longer smear the line.** `skewX(80deg)` turns the writing into streaks. It is dropped. `skewX(45deg)` and `skewX(4deg)` stay. `rotateX(89deg)` stays. A class may still skew. Colour stays.
- **An opacity of 0.02 can no longer hide the desk.** `html { opacity: 0.02 }` leaves no ink. It is dropped. `opacity: 0.1` and `opacity: 0.5` stay. A star at `0.85` stays. A star `filter: opacity(0.7)` is dropped. `filter: opacity(0.4)` on `html` stays. A class may still fade. Colour stays.
- **A washing veil can no longer cover the desk.** A fixed `::before` with `backdrop-filter: brightness(3) contrast(0.4)` or `invert(0.5)` paints out the page. That filter is dropped. `backdrop-filter: blur(2px)` stays. A class may still use a veil. Colour stays.

Windows installer: not rebuilt this pass. The published installer remains Quire-Setup-1.9.16.exe.

Play bundle: unchanged, versionName `1.0.1`, versionCode `2`.

---

# Quire 1.9.39 — The first screen still has the writing

Released 29 October 2026.

- **A grid row written another way can no longer hide the desk.** `grid-template: 0px / 1fr`, `grid: 0px / 1fr`, `minmax(0px, 0px)`, `minmax(0px, 1px)`, `repeat(1, 0px)`, `0fr`, `grid-auto-rows: 0px`, and a `2px` row follow a zero track. Those are dropped on a star with overflow hidden. A row of `8px` stays. `minmax(0px, 1fr)` stays. `1fr 0px` stays. A zero row with no clip stays. A class may still use a zero row. Colour stays.
- **contain:size together with a clip can no longer hide the desk.** `*{contain:size;overflow:hidden}` leaves no writing. The contain is dropped. `contain:size` alone stays. Overflow alone stays. A class may still use both. Colour stays.
- **Several blocks before the writing can no longer clear the first screen together.** `html::before` at `24em` and `body::before` at `24em` are each under `47em`, and together they are not. `*::before` at `16em`, and `min-height: 20em`, clear it too. Those lengths are dropped. `*::before` at `8em` stays. `html::before` at `46em` stays. `html::after` may still be a full screen. `.note::before` may still push that class. A block with `content: none` stays. Fixed placement stays. Colour stays.
- **A thin window or an evenodd frame can no longer hide the desk.** `xywh(0 0 40px 100%)` and an evenodd polygon inset by `2%` miss the writing. Those are dropped on `html`, `body`, and a star. `xywh(0 0 240px 120px)` stays. A triangle stays. A class may still clip. Colour stays.
- **A flex item of no size can no longer hide the desk.** `* > *{flex:0 0 0px;overflow:hidden;min-height:0}` inside a clipping column leaves no writing. The flex is dropped. `flex:1` stays. The min size and the clip stay. A class may still use a zero basis. Colour stays.
- **A mask composite can no longer punch out the desk.** `mask-composite: exclude` and `-webkit-mask-composite: xor` on two full masks leave a blank. Those composites are dropped. The mask image stays. A class may still use xor. Colour stays.
- **An indent of 60em can no longer hide the desk.** `text-indent: -60em` and `-900px` move the line off the page. Those are dropped. `-400px` and `-100ch` stay. A class may still indent. Colour stays.

Windows installer: not rebuilt this pass. The published installer remains Quire-Setup-1.9.16.exe.

Play bundle: unchanged, versionName `1.0.1`, versionCode `2`.

---

# Quire 1.9.38 — The page colour still cannot cover the ink

Released 29 October 2026.

- **A light stroke or fill written as xyz can no longer paint out the letters.** `color(xyz-d65 0.95 1 1.09)`, `color(xyz 0.95 1 1.09)`, `color(xyz-d50 0.96 1 0.82)`, and `color(xyz-d65 95% 100% 108%)` follow a light srgb stroke. A `6px` stroke in that colour is dropped. The same colour as a text fill, or as `*{color:…}`, is dropped. A thick line-through in that colour is dropped. A `1px` stroke stays. A dark `color(xyz-d65 0.04 0.04 0.04)` stays. `html { color: … }` stays, because the desk ink wins. A class may still use that colour. Colour stays.
- **A page colour written as calc() of its own channels, or as color(from), can no longer paint out the letters.** `rgb(from #f3eee6 calc(r) calc(g) calc(b))` is still the page. `color(from #f3eee6 srgb r g b)` is still the page. Those are dropped on a star, and a `6px` stroke in that colour is dropped. `rgb(from #1c1917 calc(r) calc(g) calc(b))` stays. A class may still use the page colour. Colour stays.
- **A path slit can no longer hide the desk.** `path('M0 0 H800 V8 H0 Z')` is a full-width strip of `8px`. It is dropped on `html`, `body`, and a star. `path('M0 0 L10 0 L0 10 Z')` stays. A class may still clip. Colour stays.
- **A first line on the star can no longer paint out the writing.** `*::first-line` with `color: #f3eee6` or `font-size: 0` follows a page colour and a zero size. Those are dropped. `*::first-line { color: red }` stays. `.note::first-line` may still style that class. `p::first-line` may still style that element. Colour stays.
- **A keyframe in the page colour can no longer paint out the letters.** `@keyframes` that ends on `#f3eee6`, played on `html`, `body`, or a star, follows a keyframe of `opacity: 0`. The animation is dropped. A keyframe that ends on red stays. A class may still play the page-coloured keyframe. Colour stays.
- **brightness(6) and brightness(7) can no longer wash the line out.** They follow `brightness(8)`. `brightness(5)`, `brightness(4)`, and `brightness(2)` stay. `brightness(600%)` is dropped. A grayscale filter stays. A class may still wash. Colour stays.
- **A mix that lands on the page colour can no longer paint out the letters.** `color-mix(in srgb, white 95%, black)` is the page. It is dropped on a star. `color-mix(in srgb, #f3eee6 80%, #1c1917)` stays. A class may still mix. Colour stays.

Windows installer: not rebuilt this pass. The published installer remains Quire-Setup-1.9.16.exe.

Play bundle: unchanged, versionName `1.0.1`, versionCode `2`.

---

# Quire 1.9.37 — The ink stays ink

Released 29 October 2026.

- **A page-coloured text fill can no longer paint out the letters.** `-webkit-text-fill-color` and `text-fill-color` in the page colour follow a clear fill. `#f3eee6`, `white`, `canvas`, `light-dark(#f3eee6, #f3eee6)`, `rgb(from #f3eee6 r g b)`, and a variable set to that colour are dropped on `html`, `body`, and a star. `#1c1917` stays. A class may still fill. Colour stays.
- **A star in the page colour can no longer paint out the letters.** `*{color:#f3eee6}` and `body *{color:white}` set the colour on the writing itself. Those are dropped. `*{color:#1c1917}` and `*{color:red}` stay. `html{color:#f3eee6}` stays, because the desk ink wins. A class may still use the page colour. Colour stays.
- **A light stroke split across rules, or written as a variable, light-dark, canvas, or rgb(from), can no longer paint out the letters.** A wide width in one rule and a page colour in another are the same stroke. `6px var(--c)`, `light-dark(#f3eee6, #f3eee6)`, `canvas`, `field`, and `rgb(from #f3eee6 r g b)` follow a light hex stroke. The width is dropped. A `1px` light stroke stays. A dark `6px #1c1917` stays. A class may still stroke. Colour stays.
- **A thick line-through split across rules, or written as a variable or light-dark, can no longer paint out the letters.** The thickness in a second rule follows the shorthand. `line-through 1em var(--c)` and `light-dark(#f3eee6, #1c1917)` follow a page-coloured line. The thickness is dropped. `line-through 0.5em` stays. `underline 1em` stays. A dark `1em` line stays. A class may still draw a line. Colour stays.
- **A washing blend can no longer hide the desk.** `mix-blend-mode: screen`, `plus-lighter`, `lighten`, `overlay`, `soft-light`, `color`, `hue`, and `color-dodge` on `html`, `body`, or a star blend the writing into the page. Those are dropped. `multiply`, `darken`, `hard-light`, and `normal` stay. A class may still blend. Colour stays.
- **A hard brightness can no longer wash the line out.** `filter: brightness(8)`, `brightness(12)`, and `brightness(800%)` leave no ink. Those are dropped. `brightness(4)` and `brightness(2)` stay. A grayscale filter stays. A class may still wash. Colour stays.
- **A slit clip can no longer hide the desk.** A `polygon()` or `shape()` that is a full-width strip of `8px`, `24px`, or `8%`, or a full-height strip of `8px`, misses the writing. A `4px` shape strip does too. Those are dropped on `html`, `body`, and a star. A strip of `80px` stays. A triangle stays. A `10px` triangle stays. A class may still clip. Colour stays.

Windows installer: not rebuilt this pass. The published installer remains Quire-Setup-1.9.16.exe.

Play bundle: unchanged, versionName `1.0.1`, versionCode `2`.

---

# Quire 1.9.36 — The first screen still has the writing

Released 28 October 2026.

- **A block before the writing, in em, rem, or lh, can no longer push it off the page.** `html::before`, `body::before`, and `*::before` with `height: 47em`, `height: 50em`, `height: 100rem`, `min-height: 100lh`, `margin-top: 50em`, or `padding-top: 100lh` follow a `100vh` push. Those lengths are dropped. `height: 46em`, `height: 40em`, `height: 50vh`, `height: 12px`, and `height: 100%` stay. `margin-top: 40em` stays. `html::after` may still be a full screen. `.note::before` may still push that class. Fixed placement stays. Colour stays.
- **A light stroke written as color() or color-mix() can no longer paint out the letters.** `6px` in `color(srgb 0.96 0.94 0.9)`, `color(srgb 96% 94% 90%)`, `color(display-p3 0.96 0.94 0.9)`, or `color-mix(in srgb, white 90%, #f3eee6)` follows a light hsl stroke. The width is dropped. A `1px` stroke in that colour stays. A dark `color(srgb 0.1 0.1 0.1)` stays. A class may still stroke. Colour stays.
- **A thick line-through in the page colour can no longer paint out the letters.** `text-decoration: line-through 1em #f3eee6`, `0.6em`, and `12px` cover the glyphs. The shorthand is dropped. The longhand thickness is dropped. `line-through 0.5em` stays. `underline 1em` and `overline 1em` stay. A dark line stays. A class may still draw a line. Colour stays.
- **A tiny clip can no longer hide the desk.** `circle(8px)`, `circle(100px)`, `circle(10%)`, `ellipse(4px 4px)`, `ellipse(40% 4px)`, `ellipse(80px 200px)`, `xywh(0 0 80px 80px)`, and `inset(42%)` miss the writing. Those are dropped on `html`, `body`, and a star. `circle(20%)`, `circle(40%)`, `circle(200px)`, `ellipse(40% 40%)`, `ellipse(200px 80px)`, `xywh(0 0 240px 120px)`, `inset(40%)`, and `inset(10%)` stay. A class may still clip. Colour stays.
- **A short box on both html and body, or a star grid row of a pixel, can no longer hide the desk.** `*{height:24px;overflow:hidden}`, `*{height:56px}`, `*{height:3em}`, `*{max-height:8px;overflow:clip}`, `*{width:24px;overflow:hidden}`, `:is(*)`, and `html, body` together clip the page. The same pair written as two rules does too. A star `grid-template-rows: 0px`, `1px`, or `0px 1fr`, and `grid-template-columns: 0px`, with overflow hidden, do too. The short size is dropped. The zero track is dropped. `*{height:64px}`, `*{height:4em}`, `*{height:60px}`, and a height with no clip stay. `html` alone and `body` alone stay. `body *` stays. A grid row of `8px` stays. `1fr 0px` stays. A class may still use a short box. Colour stays.

Windows installer: Quire-Setup-1.9.36.exe

Play bundle: unchanged, versionName `1.0.1`, versionCode `2`.

---

# Quire 1.9.35 — Another name for the same hide

Released 28 October 2026.

- **A zero in the font shorthand can no longer hide the desk.** `font: 0px/1.7 Georgia`, `font: 0 serif`, and `font: italic 0px Georgia` are `font-size: 0`. A calculation and a taken `if()` follow. Those are dropped on `html`, `body`, and a star. `font: 18px Georgia` and `font: 1.125rem Newsreader, serif` stay. An oblique angle is not the size. A class may still use a zero shorthand. Colour stays.
- **A calculated font aspect can no longer hide the desk.** `font-size-adjust: calc(0.05)`, `min(0.05, 1)`, and `ex-height calc(0.05)` leave a speck. Those are dropped. `calc(0.5)` and `0.1` stay. A class may still use a zero aspect. Colour stays.
- **A calculated face under 30% can no longer hide the desk.** `@font-face` for `Georgia` or `"Newsreader"` with `size-adjust: calc(10%)` or `min(10%, 20%)` replaces the desk face with a blank. The shrink is dropped. The family and the source stay. `calc(50%)` stays. A generic `serif` face is not the desk face, so `size-adjust: 0%` on `serif` stays. Colour stays.
- **Letter-spacing in another unit can no longer stack the line.** `-0.5rem`, `-50%`, `-0.5lh`, `-1ch`, `-1cap`, `-1ex`, and `-0.5ic` pile the line the way `-0.5em` does. Those are dropped. `-0.4rem`, `-40%`, `-0.4lh`, `-0.5ch`, `-0.5cap`, `-0.5ex`, and `-0.4ic` stay. A class may still space. Colour stays.
- **Word-spacing in another unit can no longer stack the words.** `-6em`, `-6rem`, `-6ic`, `-6lh`, `-12ch`, `-12cap`, and `-12ex` pull the later words onto the first, the way `-96px` does. Those are dropped. `-5em`, `-2em`, `-0.2em`, `-5ic`, `-4lh`, `-8ch`, `-6cap`, and `-8ex` stay. A class may still space. Colour stays.
- **A light stroke in another unit, or written as hsl, oklch, or hwb, can no longer paint out the letters.** `0.1rem`, `0.2rem`, `0.1ic`, `0.1lh`, `0.2cap`, `0.2ch`, and `0.2ex` in the page colour cover the ink. `6px` in `hsl(36 33% 95%)`, `oklch(0.96 0.02 90)`, or `hwb(40 90% 2%)` does too. The longhand width is dropped with the light colour. A `1px` light stroke stays. `0.1cap`, `0.1ch`, `0.1ex`, and `0.05lh` stay. A dark stroke stays. A class may still stroke. Colour stays.
- **A blur in another unit can no longer wipe the line.** `blur(0.5lh)`, `blur(1lh)`, `blur(0.5ic)`, `blur(1ic)`, `blur(1cap)`, `blur(1ch)`, and `blur(2ex)` follow `blur(12px)`. Those are dropped. `blur(0.2lh)`, `blur(0.5cap)`, `blur(1ex)`, `blur(0.5ch)`, and `blur(4px)` stay. A grayscale filter stays. Colour stays.
- **An indent or a shift in another unit can no longer hide the desk.** `text-indent: -80em` and `-200ch` move the line off the page. `margin-left: -500rem`, `-500lh`, `-500ic`, and `-1000ch` follow a shift of 8000px. `translate: -500em` does too. Those are dropped. `text-indent: -8em`, `-400px`, and `-100ch` stay. `margin-left: -400rem`, `-200lh`, and `-500ch` stay. `translate: -100px` stays. A class may still indent or shift. Colour stays.

Windows installer: Quire-Setup-1.9.35.exe

Play bundle: unchanged, versionName `1.0.1`, versionCode `2`.

---

# Quire 1.9.34 — The letters stay letters

Released 27 October 2026.

- **A zero font aspect can no longer hide the desk.** `font-size-adjust: 0`, `ex-height 0`, `cap-height 0`, and a number under `0.1` leave no letter. A variable set to that aspect follows. A taken `if()` follows. Those are dropped on `html`, `body`, and a star. `0.1`, `0.5`, `from-font`, and `none` stay. A class may still use a zero aspect. Colour stays.
- **A face under 30% can no longer hide the desk.** `@font-face` for `Newsreader` or `Georgia` with `size-adjust: 0%`, `10%`, or `25%` replaces the desk face with a blank. The shrink is dropped, including inside `@media`. The family and the source stay. `30%`, `50%`, and `100%` stay. `ascent-override: 0%` stays. Colour stays.
- **Security marks can no longer hide the desk.** `-webkit-text-security: disc`, `circle`, and `square` replace the letters with marks. Those are dropped. `none` stays. A taken `if()` that chooses a mark is dropped. A class may still use a mark. Colour stays.
- **Half an em of letter-spacing can no longer stack the line.** `letter-spacing: -0.5em` piles the line onto the first glyph. It is dropped. `-0.4em`, `-0.03em`, and `-8px` stay. A class may still space. Colour stays.
- **A light stroke can no longer paint out the letters.** `-webkit-text-stroke: 2px #f7f3ea` and `40px white` cover the ink with the page. The longhands do the same when the width and the light colour are together. Those widths are dropped. A `1px` light stroke stays. A dark stroke stays. A class may still stroke. Colour stays.
- **A block before the writing can no longer push it off the page.** `html::before`, `body::before`, and `*::before` with `height: 100vh`, `height: 100vw`, `min-height: 100dvh`, `margin-top: 100vh`, or `padding-top: 100vh` move the writing off the first screen. That length is dropped. `height: 12px`, `height: 50vh`, and `height: 100%` stay. `html::after` may still be a full screen. `.note::before` may still push that class. Fixed placement stays. Colour stays.

Windows installer: Quire-Setup-1.9.34.exe

Play bundle: unchanged, versionName `1.0.1`, versionCode `2`.

---

# Quire 1.9.33 — The sheet does not cover the page

Released 27 October 2026.

- **A clear text fill can no longer hide the desk.** `-webkit-text-fill-color: transparent`, `rgba(0, 0, 0, 0)`, and `rgb(0 0 0 / none)` paint the letters with nothing. Those are dropped on `html`, `body`, and a star. `#222` stays. A class may still use a clear fill. Colour stays.
- **A spacing that stacks the line can no longer hide the desk.** `letter-spacing: -12px` and `letter-spacing: -100vw` follow a line that has left the page. `word-spacing: -96px` does too. `letter-spacing: -8px`, `2px`, and `0.04em` stay. `word-spacing: -48px` and `0.2em` stay. A class may still space. Colour stays.
- **A full padding can no longer hide the desk.** `padding-left: 100vw`, `padding-left: 100%`, and `padding-top: 100vh` follow `margin-left: -100vw`. `padding-left: 16px` and `padding-left: 400px` stay. A class may still pad. Colour stays.
- **A mask of no size can no longer hide the desk.** A mask image together with `mask-size: 0` is dropped, including when the two are written as two rules. A one-pixel mask, `no-repeat`, parked off the page is dropped. `mask-size: 0` on its own stays. A mask that still covers stays. A class may still use a zero mask. Colour stays.
- **A sheet in front of the desk can no longer hide it.** `html::before`, `html:before`, `*::before`, and `body *::before` with a fixed cover and an opaque background lose that background. A quote, a small square, and a wash at `opacity: 0.15` stay. A class pseudo may still cover that class. Fixed placement stays. Colour stays.

Windows installer: Quire-Setup-1.9.33.exe

Play bundle: unchanged, versionName `1.0.1`, versionCode `2`.

---

# Quire 1.9.32 — A length by its other name

Released 26 October 2026.

- **A paint box of size zero can no longer hide the desk.** `contain: paint` or `contain: content` together with a zero width, height, or inline size is dropped, including when the two are written as two rules. `contain: paint` stays. `contain: size` stays. `width: 0` on its own stays. A paint box on `html` does not take a zero from `body`. A class may still use both. Colour stays.
- **A perspective written on the transform can no longer hide the desk.** `perspective(1px) translateZ(-100px)` and the same Z in `translate3d()` follow a tiny perspective. `perspective(800px) translateZ(-100px)` stays. `translateZ(-100px) perspective(1px)` stays. `perspective(1px)` on its own stays. A class may still use it. Colour stays.
- **A length written in another unit can no longer hide the desk.** `translateX(-100dvi)`, `translateY(-100dvb)`, `translateY(-100lvb)`, and `translateX(-100svi)` follow `translateX(-100vw)`. `translateX(-10000q)` and `margin-left: -10000q` follow a shift of 8000px. `translateX(-4000q)` and `translateX(-100px)` stay. `font-size: calc(1cap - 1cap)`, `calc(1q - 1q)`, and `calc(0 * 1q)` follow `font-size: 0`. `font-size: 1cap` stays. `filter: blur(20q)` follows `blur(12px)`. `blur(10q)` and `blur(4px)` stay. Inside `if(media())`, `min-width: calc(1cap - 1cap)`, `calc(1q - 1q)`, `calc(0 * 1q)`, `0rcap`, and `0ric` are this page, so a taken zero is dropped. `not` of that query drops the else zero. `min-width: calc(10px)`, `hover`, `color <= 8`, and `device-pixel-ratio` stay. A class may still use these. Colour stays.
- **A large absolute indent can no longer hide the desk.** `text-indent: -9999px` and `text-indent: -1000px` move the line off the page, and the page does not scroll back. A variable set to that indent follows. `text-indent: -400px` stays. `text-indent: -100%` stays unless nowrap and a clip already drop it. `text-indent: 2em` stays. A class may still indent. Colour stays.

Windows installer: Quire-Setup-1.9.32.exe

Play bundle: unchanged, versionName `1.0.1`, versionCode `2`.

---

# Quire 1.9.31 — The page reads the query

Released 26 October 2026.

- **A zero length written another way can no longer hide the desk.** `min-width: 0e0px`, `0e+0px`, `+0px`, and `-0px` follow `min-width: 0px`. `calc(0px)`, `calc(1px - 1px)`, and `calc(0cap)` follow it. A taken zero is dropped. `min-width: 10px` and `calc(10px)` stay. `1px <= width` stays. Colour stays.
- **A join the page does not read can no longer hide the desk.** Inside `if(media())`, `and` and `or` count only when each side is in parentheses. `min-width: 0px or min-height: 0px` is not this page, so the else zero is dropped and a zero only in that join stays. `(min-width: 0px) or (min-height: 0px)` is still this page. A comma is not an or. `orientation: portrait, orientation: landscape` is not this page. The same list written with `or` and parentheses is still this page. `media(screen, print)` stays not this page. Colour stays.
- **A comparison that is still the page, or is not, can no longer hide the desk.** `resolution: 0dpi` and `resolution = 0dppx` are not this page. `not (resolution: 0dpi)` is. `color: 0`, `0 = color`, `min-color: 17`, `color > 16`, and `17 <= color` follow the ceiling that already treats `color <= 16` as this page. `color <= 8` stays. `monochrome: 1`, `monochrome = 1`, `monochrome >= 1`, and `1 = monochrome` are not this page. `monochrome <= 0` stays this page. `device-aspect-ratio` and `device-aspect-ratio > 0/1` are this page. `max-device-aspect-ratio: 0/1` is not. `-webkit-device-pixel-ratio > 0` and `-webkit-min-device-pixel-ratio: 0` are this page. `-webkit-max-device-pixel-ratio: 0` and `-webkit-device-pixel-ratio: 0` are not. `-webkit-device-pixel-ratio: 1` stays. `scan` and `scan: progressive` are not this page. `not (scan)` is. `hover`, `pointer`, `update`, and `prefers-reduced-motion` stay. Colour stays.

Windows installer: Quire-Setup-1.9.31.exe

Play bundle: unchanged, versionName `1.0.1`, versionCode `2`.

---

# Quire 1.9.30 — An edge is not a turn

Released 26 October 2026.

- **An edge-on turn can no longer hide the desk.** `rotateX(90deg)`, `rotateY(90deg)`, `rotate3d(1, 0, 0, 90deg)`, `rotate: x 90deg`, and the same angle as `0.25turn`, `100grad`, or `pi * 1rad / 2` flatten the page the way `scale(0)` does. `skewX(90deg)` and `skew(45deg, 45deg)` do too. A variable, a taken `if()`, and a keyframe follow. `rotate(2deg)`, `rotateZ(90deg)`, `rotate: 90deg`, `rotateX(89deg)`, `skewX(4deg)`, and `scale(-1)` stay. A class may still turn. Colour stays.
- **A full shift written as a position or a margin can no longer hide the desk.** `left: -100%`, `inset: -100%`, `margin-left: -100vw`, and `translateX(-9999px)` follow `translate(-100%)`. `left: 4px` and `margin-left: 16px` stay. A class may still shift. Colour stays.
- **A size and a paint together, or a motion path, can no longer hide the desk.** `contain: strict` and `contain: size paint` follow a zero box. `contain: size` and `contain: paint` stay. `offset-path` other than `none` is dropped on the desk. A class may still use both. Colour stays.
- **A back-face flip, a wiping blur, or a one-line indent can no longer hide the desk.** `backface-visibility: hidden` together with `rotateY(180deg)` is dropped. Either one alone stays. `rotateZ(180deg)` with a hidden back stays. `scale(-1)` stays. `filter: blur(12px)` is dropped. `blur(4px)` and a grayscale filter stay. `text-indent: -100%` together with `nowrap` and a clipped overflow is dropped. `text-indent: 2em` stays. Colour stays.
- **A tiny perspective and a Z shift can no longer hide the desk.** `perspective: 1px` on the desk together with `translateZ(-100px)` follows a zero scale. Either one alone stays. `perspective: 800px` with that same shift stays. Colour stays.

Windows installer: Quire-Setup-1.9.30.exe

Play bundle: unchanged, versionName `1.0.1`, versionCode `2`.

---

# Quire 1.9.29 — A feature with no off switch

Released 25 October 2026.

- **A boolean feature that is still the page can no longer hide the desk.** `media(orientation)`, `media(display-mode)`, `media(prefers-color-scheme)`, `media(color-gamut)`, `media(width)`, `media(height)`, `media(device-width)`, `media(device-height)`, and `media(-webkit-device-pixel-ratio)` are this page, the same way the full list or `width > 0px` already was. A taken zero is dropped. `device-width > 0px` follows it. `media(orientation: landscape)`, `media(display-mode: browser)`, `media(prefers-color-scheme: light)`, `media(hover)`, `media(pointer)`, `media(update)`, `media(1px <= width)`, and `media(prefers-reduced-motion)` stay. A taken `0.5` stays. Colour stays.
- **A zero root size can no longer hide the desk.** `font-size: 0`, `0px`, `0%`, and `0rem` on `html`, `:root`, `body`, or a star follow `opacity: 0`, including a variable set to that zero, a taken `if()`, and a keyframe. `font-size: 18px` and `1.125rem` stay. A size that is not zero stays. A class may still use a zero size. A print size stays. Colour stays.

Windows installer: Quire-Setup-1.9.29.exe

Play bundle: unchanged, versionName `1.0.1`, versionCode `2`.

---

# Quire 1.9.28 — The type is not the feature

Released 24 October 2026.

- **A media type inside if(media()) can no longer hide the desk.** `media()` takes a feature, not `screen`, `all`, `print`, or `only`. `media(screen)`, `media(not print)`, `media(all)`, `media(screen, print)`, and `media(screen and (min-width: 0px))` are not this page, so the else zero is dropped and a zero only in that query stays. `media(min-width: 0px)` is still dropped when the taken value is zero. Colour stays.
- **A comparison the page still answers can no longer hide the desk.** `media(scripting)`, `media(not (grid))`, `media(monochrome: 0)`, `media(monochrome >= 0)`, `media(monochrome <= 0)`, `media(color-index: 0)`, `media(color-index >= 0)`, `media(color >= 0)`, `media(max-color: 100)`, `media(dynamic-range)`, `media(dynamic-range: standard)`, `media(resolution)`, `media(aspect-ratio)`, `media(aspect-ratio >= 0/1)`, `media(min-device-width: 0px)`, `media(horizontal-viewport-segments >= 1)`, and `media(-webkit-transform-3d)` follow a taken if() of zero. `media(monochrome > 0)`, `media(dynamic-range: high)`, `media(max-aspect-ratio: 0/1)`, `media(max-device-width: 0px)`, `media(resolution >= 0)` with no unit, and `media(grid = 0)` are not this page, so the else zero is dropped. `media(color-index > 0)`, `media(min-resolution: 2dppx)`, `media(hover)`, and `media(pointer)` stay. Colour stays.
- **A support the page can answer can no longer hide the desk.** `supports(--x: 1)`, `supports(not (--x: 1))`, `supports(color: rgb(1 0 0 / 1))`, `supports(background-color: red)`, `supports(font-family: serif)`, `supports(font-family: NotARealFont)`, `supports(color-scheme: light dark)`, `supports(flex: 1 1 auto)`, `supports(user-select: none)`, `supports(font-variant: normal)`, `supports(text-decoration: none)`, `supports(writing-mode: horizontal-tb)`, and `supports(column-width: 10em)` follow a support this page already has. When the page itself can answer `supports()`, that answer is used, including a function this page can already parse. `supports(user-select: no-such)` is not taken, so the else zero is dropped. `supports(display: no-such)` stays. A taken `0.5` stays. Colour stays.

Windows installer: Quire-Setup-1.9.28.exe

Play bundle: unchanged, versionName `1.0.1`, versionCode `2`.

Windows installer: Quire-Setup-1.9.28.exe

Play bundle: unchanged, versionName `1.0.1`, versionCode `2`.

---

# Quire 1.9.27 — A query the page still answers

Released 24 October 2026.

- **A media list, or a query that is still the page, can no longer hide the desk.** `media(screen, print)` follows `media(screen or print)`. `media(print, speech)` is not this page, so the else zero is dropped. A zero length in `cap`, `ic`, `lh`, `rlh`, `rex`, or `rch` follows `min-width: 0px`. `min-color: 1`, `color >= 1`, `color > 0`, `not (monochrome)`, `color-gamut: srgb`, `resolution > 0dpi`, and `min-resolution: 1dpi` follow `media(color)`. A full list of `orientation`, `hover`, `any-hover`, `pointer`, `any-pointer`, `update`, `overflow-block`, `overflow-inline`, `dynamic-range`, `forced-colors`, `prefers-reduced-motion`, `prefers-color-scheme`, `prefers-contrast`, `prefers-reduced-transparency`, or `display-mode` is still this page. `media(hover: hover)` on its own stays. `inverted-colors`, `video-dynamic-range`, `prefers-reduced-data`, `environment-blending`, `scan`, and `nav-controls` are not this page, so the else zero is dropped and a zero only in that list stays. `media(min-width: 10px)` stays. Colour stays.
- **A support the page already has, or one it does not, can no longer hide the desk.** `supports(not (display: block))` is not taken, so the else zero is dropped. `supports(not (display: no-such))` is taken. `font-size: .5em`, `width: .5px`, `1ch`, `1cap`, `1lh`, `calc(1px)`, `1e2px`, and `aspect-ratio: 1` follow a length this page can use. `box-sizing: border-box`, `transform: none`, `font-weight: 400`, `white-space: normal`, and `display: none` follow a support the page already has. `supports(display: no-such)` stays. A colour this page does not know, written as a word, is not taken, so the else zero is dropped. A taken `0.5` stays. Colour stays.
- **An RTF field with no result is a space.** `{\field{\*\fldinst PAGE}}` between two words no longer glues them. The field code stays off the page. A result that is real text stays. A Word `w:fldSimple` is a space on either side of that text. Quire still does not invent the page number.

Windows installer: Quire-Setup-1.9.27.exe

Play bundle: unchanged, versionName `1.0.1`, versionCode `2`.

---

# Quire 1.9.26 — The screen is still the page

Released 23 October 2026.

- **A media type that is still the page can no longer hide the desk.** `media(screen)`, `media(only screen)`, `media(not print)`, and `media(not speech)` follow a taken `if()` of zero. `media(print)` and `media(speech)` are not this page, so a zero only in that branch stays and the else zero is dropped. `media(screen and (min-width: 0px))`, `media(0px < width)`, `media(width > 0px)`, and `media(min-monochrome: 0)` follow it. `media(min-width: 10px)` stays. Colour stays.
- **A support written with a keyword or an important flag can no longer hide the desk.** `supports(display: initial)`, `inherit`, `unset`, `revert`, and `revert-layer` follow a taken `if()` of zero. `supports(display: block !important)`, `supports(font-size: medium)`, `supports(width: fit-content)`, `supports(min-width: 0)`, and `supports(max-width: none)` follow it. `supports(display: no-such)` stays. A taken `0.5` stays. Colour stays.
- **An if() that is not a hide is no longer read as one.** `display: if(media(print): none; else: block)` stays, because print is not this page. `display: if(media(screen): none; else: block)` is dropped. The same reading applies to scale, zoom, a filter, a clip, and a shift. Colour stays.
- **A matrix shift, or a container size, can no longer hide the desk.** `matrix(1, 0, 0, 1, -100%, 0)` and the same shift in `matrix3d()` follow `translate(-100%)`. `translateX(-100cqi)` and `translateY(100cqb)` follow `translateX(-100vw)`. `matrix(1, 0, 0, 1, 4px, 0)` stays. `translateX(4px)` stays. A turn stays. `scale(-1)` stays. A class may still shift. Colour stays.

Windows installer: Quire-Setup-1.9.26.exe

Play bundle: unchanged, versionName `1.0.1`, versionCode `2`.

---

# Quire 1.9.25 — A query the page already answers

Released 23 October 2026.

- **A support the page already has, written another way, can no longer hide the desk.** `supports(display: table-cell)`, `supports(position: relative)`, `supports(overflow: hidden)`, `supports((display: flex))`, `supports(selector(:root))`, `supports(width: 2px)`, `supports(font-size: 16px)`, `supports(color: Canvas)`, `supports(aspect-ratio: 1 / 1)`, and `supports(display: flex) and supports(display: grid)` follow a taken `if()` of zero. `supports(display: no-such)` stays. A colour this page does not know stays. A taken `0.5` stays. Colour stays.
- **A media query that is still the page can no longer hide the desk.** `media(min-width: 0em)`, `media(min-width: 0vw)`, `media((min-width: 0px))`, `media(all)`, `media(min-width: 0px) and media(min-height: 0px)`, `media(0px <= width)`, `media(scripting: enabled)`, `media(grid: 0)`, `media(min-color: 0)`, and `media(min-resolution: 0dpi)` follow a taken `if()` of zero. `not media(max-width: 0px)` follows it. `media(max-width: 0px)` is not this page, so `else: 0` follows `opacity: 0` and `else: 1` stays. `media(min-width: 10px)` stays. Colour stays.
- **progress() of zero is still zero.** `progress(0, 0, 1)` follows `opacity: 0`, including a filter, a zoom, and a custom property set to it. `progress(1, 0, 2)` stays. A class may still use a zero progress. Colour stays.
- **A clear colour written with commas can no longer hide the desk.** `rgb(0, 0, 0, 0)` and `hsl(0, 0%, 0%, 0)` follow a clear mask. `rgb(0, 0, 0)` stays. A class may still use that mask. Colour stays.
- **A custom property set to a clear mask can no longer hide the desk.** `mask-image: var(--c)` follows the gradient when `--c` is only transparent. A gradient that still has black stays. A class may still use that mask. Colour stays.
- **A shape written with commas can no longer hide the desk.** `shape(from 0 0, line to 10px 0, line to 20px 0, close)` follows a polygon with no area. A triangle stays. Colour stays.
- **A full shift can no longer hide the desk.** `translate(-100%, 0)`, `translateX(-100%)`, `translate3d(-100%, 0, 0)`, `translate: -100% 0`, and `translateX(-100vw)` follow a move off the page. `translateX(4px)` stays. A turn stays. `scale(-1)` stays. A class may still shift. Colour stays.
- **A Word field mark is a space.** `w:fldChar` between two runs no longer glues the words. The field code stays off the page. The result, when it is real text, stays.

Windows installer: Quire-Setup-1.9.25.exe

Play bundle: unchanged, versionName `1.0.1`, versionCode `2`.

---

# Quire 1.9.24 — A negative is still zero

Released 22 October 2026.

- **A language list that still names the page can no longer hide the desk.** `html:lang(en, fr)` and `html:lang("en", "fr")` follow `html:lang(en)`. `html:lang(fr, de)` does not match this page, so that rule stays. `html:not(:lang(en))` stays. Colour stays.
- **A negative opacity is still zero.** `opacity: -1`, `opacity: -1%`, `calc(0 - 1)`, `sign(-1)`, and `cos(atan2(0, -1))` follow `opacity: 0`, including a custom property set to that negative. `filter: opacity(-1)`, `brightness(-1)`, and `contrast(-1%)` follow it. `brightness(1)` stays. `scale(-1)` stays. `zoom: -1` stays. A class may still use a negative opacity.
- **The last child's index is still zero.** `sibling-index() - sibling-count()` is zero on `html` and on `body`. `sibling-index() - 1` is zero on `html`. `body { opacity: calc(sibling-index() - 1) }` stays. A class stays. A star under the desk that is not the desk itself stays. `height: calc(sibling-index() - 1)` with overflow hidden follows a zero box on `html`. The same pair on `body` stays. Colour stays.
- **A support the page already has can no longer hide the desk.** `supports(display: inline-flex)`, `supports(display: inline-grid)`, `supports(color: color(srgb 1 0 0))`, and `supports(color: oklch(0.5 0.1 30))` follow a taken `if()` of zero. A colour this page does not know stays. A taken `0.5` stays. Colour stays.
- **A clear colour written as none can no longer hide the desk.** `rgb(0 0 0 / none)` and `color(srgb 0 0 0 / none)` follow a clear mask. A gradient that still has black stays. A class may still use that mask. Colour stays.

Windows installer: Quire-Setup-1.9.24.exe

Play bundle: unchanged, versionName `1.0.1`, versionCode `2`.

---

# Quire 1.9.23 — The page is still the page

Released 22 October 2026.

- **A direction that is still the page can no longer hide the desk.** `:dir(ltr)` follows `html` and `body`, including inside `:is()`, `:nth-child(1 of :dir(ltr))`, and a query. `:dir(rtl)` does not match this page, so that rule stays. A class may still use `:dir(ltr)`. `[lang="EN" i]` follows `[lang=en]`. `[lang=EN]` and `[lang=EN s]` stay. Colour stays.
- **A scope written as the parent can no longer hide the desk.** `html { @scope (&) { :scope { display: none } } }` follows `html`. `@scope (html) { & { display: none } }` and `@scope (html) { & > * { display: none } }` follow it. `@scope (.note) { & { display: none } }` can still hide that class. Colour stays.
- **A taken support or style that is still zero can no longer hide the desk.** `if(supports(color: red): 0; else: 1)` follows `opacity: 0`. `if(style(--x: 1): 1; else: 0)` follows it when `--x` is not 1. `if(style(--x: 1): 0; else: 1)` follows it when `--x` is 1. A taken `0.5` stays. `if(media(max-width: 0px): 0; else: 1)` stays. Colour stays.
- **A clear colour written another way can no longer hide the desk.** `color()`, `oklch()`, `lab()`, `lch()`, `color-mix()`, and `light-dark()` that are only transparent follow a clear mask. A colour that still has black stays. `light-dark(black, transparent)` stays. A class may still use a clear mask. Colour stays.
- **A calculated cover can no longer hide the desk.** `inset(calc(100%))`, `inset(calc(50% + 50%) 0)`, and `inset(calc(100% + 0px))` follow `inset(100%)`. `inset(calc(10%))` stays. `inset(calc(100px))` stays. A polygon of zero area still hides when a unitless zero sits beside a length. A triangle stays. Colour stays.

Windows installer: Quire-Setup-1.9.23.exe

Play bundle: unchanged, versionName `1.0.1`, versionCode `2`.

---

# Quire 1.9.22 — A quiet match is still the desk

Released 21 October 2026.

- **A quiet match can no longer hide the desk.** A bare `:scope`, and `html:scope`, follow `:root`. `:defined` and `:read-only` follow `html`. `div:defined` and `div:read-only` can still use `display: none`. `:read-write` stays. `@scope (.note)` can still hide that class. A class inside a desk scope can still hide that class. Colour stays.
- **A filter that still names the page can no longer hide it.** `body:nth-child(1 of body)` and `body:nth-child(odd of body)` follow `body`. `:nth-child(n of *)` still does. `html:has(body)`, `body:has(div)`, `html:not(:has(#quire-missing))`, `html:lang(en)`, and `html:not(:lang(fr))` follow the desk. `html:not(:lang(en))` does not match this page, so that rule stays. `html .note` can still use `display: none`. Colour stays.
- **A taken branch that is still zero can no longer hide the desk.** `if(media(min-width: 0px): 0; else: 1)`, `if(supports(display: flex): 0; else: 1)`, and `if(else: 0)` follow `opacity: 0`. A branch that is not taken stays. A taken `0.5` stays. `sibling-index() - sibling-index()`, `sibling-count() - sibling-count()`, and `min(sibling-index(), 0)` follow `opacity: 0`. `sibling-index() / sibling-index()` is one and stays. Colour stays.
- **A cover that is still a cover can no longer hide the desk.** `clip-path: inset(100% 0)` and `inset(0 100%)` follow `inset(100%)`. `inset(10% 0)` stays. `inset(100px)` stays. A mask that is only transparent follows `opacity: 0`, including `#0000`. A gradient that still has black stays. A class may still use that mask. Colour stays.

Windows installer: Quire-Setup-1.9.22.exe

Play bundle: unchanged, versionName `1.0.1`, versionCode `2`.

---

# Quire 1.9.21 — The scope is still the desk

Released 21 October 2026.

- **A scope whose root is the desk can no longer hide it.** `@scope (html)`, `@scope (body)`, `@scope (:root)`, and `@scope (*)` follow `html` when the rule is `:scope`. A scope on a class, `@scope (.note)`, can still hide that class. A class inside a desk scope can still hide that class. Colour stays.
- **A starting style can no longer hide the desk.** `@starting-style` on `html`, and the same hide nested on the desk, follow `opacity: 0`. A nested query on the desk follows it. A starting style on a class can still hide that class. Colour stays.
- **Pi times one radian is still zero.** `sin(pi * 1rad)`, `cos(pi * 1rad / 2)`, and `sin(2 * pi * 1rad)` follow `opacity: 0`, including inside a filter and a zoom. `sin(90deg)` stays. `exp(0)` stays. `cos(asin(0))` stays. A class may still use that zero.
- **A clip with no area can no longer hide the desk.** `clip: rect(0, 0, 0, 0)` and `shape()` with no area follow `circle(0)`. A rectangle stays. A triangle stays. A curve stays. A class may still clip. Fixed placement stays.
- **A zero box can no longer hide the desk.** `height: 0` or `width: 0` together with `overflow: hidden` or `overflow: clip` follows `display: none`. `height: 100%` with overflow hidden stays. A class may still collapse. Colour stays.
- **An RTF letter follows the font.** Japanese, Cyrillic, and the other charsets this runtime can name come across when the font says so, even if the document page is Windows-1252. Switching back to an ANSI font is that page again. Windows-1252 is unchanged. A Johab font, and a DOS charset, are still one byte.

Windows installer: Quire-Setup-1.9.21.exe

Play bundle: unchanged, versionName `1.0.1`, versionCode `2`.

---

# Quire 1.9.20 — The star under the desk

Released 20 October 2026.

- **A star under the desk can no longer hide the page.** `body > *`, `body *`, `body > * > *`, `:is(body > *)`, `:where(body > *)`, and a nested `& > *` on the desk follow a bare `*`. A star that only excludes a class follows it too. A class under the desk, `html .note`, can still hide that class. `.note-body` can still use `display: none`. `body.note` can still use `display: none`. A named element such as `div` may still use `display: none`. Colour stays.
- **Sin of a half turn is still zero.** `sin(atan2(0, -1))` follows `opacity: 0`, including inside a filter, a scale, and a zoom. `cos(asin(0))` stays. `exp(0)` stays. A turn stays.
- **A clip with no area can no longer hide the desk.** `polygon()` with no area, `xywh()` with a zero width or height, `rect()` with no width or height, and a `path()` that does not enclose an area follow `circle(0)`. A custom property set to that clip follows it. A triangle stays. `circle(40%)` stays. `inset(100px)` stays. A class may still clip.
- **An RTF letter in a page this runtime can name is that letter.** Japanese, simplified Chinese, Korean, traditional Chinese, and Mac Roman come across. Windows-1252 is unchanged. A DOS page this runtime cannot name is still one byte.

Windows installer: Quire-Setup-1.9.20.exe

Play bundle: unchanged, versionName `1.0.1`, versionCode `2`.

---

# Quire 1.9.19 — The desk's own name

Released 20 October 2026.

- **A selector that still matches the desk can no longer hide it.** A space inside `:nth-child(2n + 1)` or `:nth-child(n of *)` is still that child. `head + body` and `html>*` follow `body`. `[data-theme]`, `[data-device]`, `[lang=en]`, and `.antialiased` are the desk itself. A class under the desk, `html .note`, keeps `display: none`. A star in front of a class still hides that class. `[contenteditable]` stays.
- **A registered property can no longer hide the desk.** `@property` with `initial-value: 0` or `initial-value: none` follows `opacity: 0` and `display: none` when the desk reads that variable. An explicit `0.5` still wins.
- **Another spelling of zero can no longer hide the desk.** `calc(1 / infinity)`, `min(infinity, 0)`, `exp(-infinity)`, `calc(e - e)`, `asin(0)`, and `calc(asin(0) / 1rad)` follow `opacity: 0`. `exp(0)` stays. `min(infinity, 1)` stays. `sin(90deg)` stays. `acos(0)` stays. `pow(0, 0)` stays. `log(10)` stays.
- **A clip can no longer hide the desk.** `clip-path: inset(100%)`, `inset(50%)`, `circle(0)`, and `circle(0px)` are dropped on the desk. `inset(10%)` stays. `circle(40%)` stays. A class can still clip. A grayscale filter stays. A turn stays. Fixed placement in an add-on stays.

Windows installer: Quire-Setup-1.9.19.exe

Play bundle: unchanged, versionName `1.0.1`, versionCode `2`.

---

# Quire 1.9.18 — A zero is still zero

Released 19 October 2026.

- **A power of ten that is still zero can no longer hide the desk.** `0e0`, `0E+2`, `.0e1`, `-0`, and `0e-1` follow `opacity: 0`. `1e-1` stays. `zoom: 0e0` and `scale(0e0)` follow `scale(0)`.
- **A math call that is still zero can no longer hide the desk.** `sign(0)`, `round(0, 1)`, `mod(0, 1)`, `rem(0, 1)`, `hypot(0, 0)`, `pow(0, 1)`, `log(1)`, `sqrt(0)`, `sin(0)`, `sin(180deg)`, `sin(pi)`, `cos(90deg)`, and `tan(0)` follow `opacity: 0`. `sin(90deg)` stays. `pow(0, 0)` stays. `log(10)` stays. `max(0, 1)` stays. A grayscale filter stays. A turn stays.
- **A star in any namespace can no longer hide the desk.** `*|*`, `*|* *|*`, `*|* > *|*`, and `*|*+*|*` follow a bare `*`. A class can still use `display: none`. A star in front of a class can still hide that class.
- **An RTF shape instruction keeps its words.** The words come across once. The words on either side stay apart. A bookmark stays off the page.
- **A paragraph reset in the middle of a line is not a break.** `\pard` after `\par` still starts the next paragraph. The delimiter space is still not a word space.

Windows installer: Quire-Setup-1.9.18.exe

Play bundle: unchanged, versionName `1.0.1`, versionCode `2`.

---

# Quire 1.9.17 — The desk stays visible

Released 19 October 2026.

- **A selector that still matches the desk can no longer hide it.** `:nth-child(n)`, `:nth-of-type(n)`, `:first-child` on the page itself, `:not(:not(*))`, and `:not(.note)` follow a bare `*`. A star written beside a class in the same rule follows it too. A class on its own can still use `display: none`. A star in front of a class can still hide that class.
- **Another spelling of zero can no longer hide the desk.** `min(0, 1)`, `max(0, 0)`, `clamp(0, 0, 1)`, `abs(0)`, and `calc(0px / 1px)` follow `opacity: 0`. `brightness(0)` and `contrast(0)` follow `filter: opacity(0)`. A `matrix()` that flattens the page follows `scale(0)`. `min(0.5, 1)` stays. `calc(1px / 2px)` stays. A grayscale filter stays. `rotate()` and `rotateY()` stay.
- **A keyframe can no longer hide the desk.** An animation that reaches `opacity: 0` or `display: none` is not applied to `html`, `body`, or every element. A turn animation stays. A class can still use that animation.
- **A nested rule on the desk can no longer hide it.** `html { & { display: none } }` follows `html { display: none }`. Colour in that rule stays.
- **A Word embedded part keeps the words apart.** `w:contentPart` is a space. The part is not invented.
- **An RTF picture or object group keeps the words apart.** The group is still not body text. The words on either side stay apart.
- **The facing page and print keep the picture layout.** Fit, size, Left, Center, Right, Wrap, Behind, and In front follow the editor. A corner drag still keeps the size you dragged to. The editor frame is unchanged.

Windows installer: Quire-Setup-1.9.17.exe

Play bundle: unchanged, versionName `1.0.1`, versionCode `2`.

---

# Quire 1.9.16 — The picture stays where you put it

Released 19 October 2026.

- **Fit, Stretch, Fill, and S M L Full apply again after a corner drag.** Choosing one clears the pixel size that was covering it. A corner drag still keeps the width and the height you dragged to.
- **Left, Center, and Right move the picture.** Center is written on the picture. Left and Right sit on that side of the page. Center leaves Wrap and sits on its own line. A picture you have not aligned stays in the line.
- **Wrap text keeps Fit, Stretch, and Fill.**
- **Behind text and In front of text keep their place.** The paragraph keeps the picture's height, so it does not collapse. Text in that paragraph can sit over or under the picture. The text margin insets it.
- **The text margin applies to Inline as well as Wrap and Break.**
- **Dragging a picture only moves Behind text and In front of text.** An inline picture no longer shifts off its gap and covers the words beside it.

Windows installer: Quire-Setup-1.9.16.exe

Play bundle: unchanged, versionName `1.0.1`, versionCode `2`.

---

# Quire 1.9.15 — The size stays a size

Released 17 October 2026.

- **A calculated zero can no longer hide the desk.** `opacity: calc(0)`, `calc(0%)`, and `calc(0 * 1)` follow `opacity: 0`. A custom property set to that zero follows it too. `zoom: 0` follows `scale(0)`. `opacity: calc(0.5)` stays. `zoom: 1.1` stays. A turn stays.
- **A star beside a star can no longer hide the desk.** `* *`, `*+*`, `*>*`, and `*~*` follow a bare `*`. A star in front of a class can still hide that class. A class rule can still use `display: none`.
- **A scientific viewport size can no longer cover the desk.** `1e2vw`, `.5e2dvh`, `+100vh`, and `1e2cqw` follow `100vw`. `1e2px` stays. Colour and a relative offset stay. An add-on may still name a viewport size. Fixed placement in an add-on stays.
- **A narrow no-break space written as a name is a space in the count.** `&nnbsp;` is that space. A written ampersand in front of the name is still the letters.
- **An RTF shape's settings are not body text.** The words in the shape still come across. A contents entry and an index entry stay off the page, the same as a header. The body after them stays.

Windows installer: Quire-Setup-1.9.15.exe

Play bundle: unchanged, versionName `1.0.1`, versionCode `2`.

---

# Quire 1.9.14 — The desk stays on the desk

Released 17 October 2026.

- **An add-on can no longer hide the desk with another spelling of zero.** `opacity: .0`, `0.`, `00`, `+0`, and a fallback of zero are dropped on `html`, `body`, `:root`, and `*`. `visibility: collapse` follows `hidden`. `filter: opacity(0)` and `scale(0)` follow `opacity: 0`. A custom property that is `none`, `hidden`, or zero can no longer be the desk's display, visibility, or opacity. `:is(*)`, `:where(*)`, and `:matches(*)` follow a bare `*`. `opacity: 0.5` stays. A class rule can still use `display: none`. Colour stays. A turn that is not a zero scale stays. Fixed placement in an add-on stays.
- **`attr()` can no longer name a picture with `type(<url>)` or `type(<image>)`.** That is the same picture as `attr(title url)`. `attr(data-note)` still reads the text. A string type stays. A quoted mention stays text. Colour stays.
- **A Word drawing, picture, or embedded object keeps the words apart.** The object is not invented. An empty Choice still keeps the only copy of the words. A text box still comes across once.
- **An RTF object placeholder keeps the words apart.** `\objattph` is a space. The object is not invented.

Windows installer: Quire-Setup-1.9.14.exe

Play bundle: unchanged, versionName `1.0.1`, versionCode `2`.

---

# Quire 1.9.13 — The words stay apart

Released 16 October 2026.

- **A container-query size can no longer cover the desk.** `cqw`, `cqh`, `cqi`, `cqb`, `cqmin`, and `cqmax` follow the same rule as `dvh`. Colour, a relative offset, a filter, and a turn stay. Fixed placement in an add-on stays. An add-on may still name those sizes.
- **An add-on can no longer hide the desk.** `display` and `pointer-events` no longer take `none` through a variable, and a bare `*` cannot hide every element. `visibility: hidden`, `content-visibility: hidden`, and `opacity: 0` on `html`, `body`, or `:root` are dropped. A class rule can still use `display: none`. Colour stays. Fixed placement in an add-on stays. A refused picture can no longer become `display: none`.
- **A Word comment, page number, date mark, or note mark keeps the words apart.** A comment reference, an annotation reference, a footnote or endnote mark, a page number, and a date part between two runs are a space. The date and the number are not invented. A phonetic guide is not written into the word. The base stays. A tab, a line break, a revision, and a field code stay as they were.
- **An RTF zero-width break stays between the letters.** `\zwbo` is a zero-width space. `\zwnbo` is a word joiner. A zero-width joiner already was.
- **An RTF header field no longer glues the words.** `\chdate`, `\chpgn`, and the other header fields are a space. Quire still does not invent the date or the page number. A footnote mark already was a space.

Windows installer: Quire-Setup-1.9.13.exe

Play bundle: unchanged, versionName `1.0.1`, versionCode `2`.

---

# Quire 1.9.12 — The address stays out

Released 16 October 2026.

- **An attribute can no longer name a remote picture.** `attr(title url)` was still fetched, and so was `attr()` inside `image()`, `image-set()`, or `cross-fade()`. The picture is refused. `attr(data-note)` still reads the text of that attribute. A quoted mention of the word stays text. Colour stays. Fixed placement in an add-on stays. A data image stays.
- **An RTF footnote or comment keeps the words apart.** The mark is a space, and the note still comes across. A text-wrapping break already was a line break.
- **A left, right, or first-page header or footer is not body text.** Those follow the same rule as a plain header. A footnote separator line is not body text either.

Windows installer: Quire-Setup-1.9.12.exe

Play bundle: unchanged, versionName `1.0.1`, versionCode `2`.

---

# Quire 1.9.11 — The name is still the name

Released 15 October 2026.

- **A backslash at the end of a CSS line no longer fetches a picture or a sheet.** The page already joined that name. `url`, `src`, `image`, and `@import` are still refused, and the same break cannot hide the desk or stay on a picture edit. A data image stays. Colour stays. Fixed placement in an add-on stays. An RTF line broken for transport is unchanged.
- **An RTF text-wrapping break is a line break.** `\lbr` no longer glues the words. A soft line already was a line break.
- **A Word footnote or endnote mark keeps the words apart.** The mark between two runs is a space, the same as a separator. A tab, a line break, a revision, and a field code stay as they were.

Windows installer: Quire-Setup-1.9.11.exe

Play bundle: unchanged, versionName `1.0.1`, versionCode `2`.

---

# Quire 1.9.10 — The page and the count

Released 15 October 2026.

- **A named character the page already shows is that character in the count.** 1.9.9 still spelled a hyphen written as `hyphen`, and a letter such as `eacute`. The named set is read once. A written ampersand in front of the name still leaves the letters. A dictionary line uses that same reading.
- **A newer viewport size can no longer cover the desk.** `dvh`, `svh`, `lvh`, and the other dynamic viewport sizes follow the same rule as `vh`. Colour, a relative offset, a filter, and a turn stay. Fixed placement in an add-on stays.
- **A cross-fade can no longer name a remote picture.** A bare address inside `cross-fade()` or `-webkit-cross-fade()` is refused. A cross-fade of two colours stays.
- **An RTF soft break is a line break.** A soft line, a soft page, and a soft column no longer glue the words. A line the file wrapped for transport is not a break on the page. A backslash in front of that line is still a break. A zero-width joiner stays between the letters.
- **An RTF file in another Windows set is those letters.** Windows-1251 and Windows-1250 no longer come across as Latin-1. Windows-1252 is unchanged.

Windows installer: Quire-Setup-1.9.10.exe

Play bundle: unchanged, versionName `1.0.1`, versionCode `2`.

---

# Quire 1.9.9 — The break is a break

Released 14 October 2026.

- **A named space that 1.9.8 still spelled out is a space in the count.** Medium, thin, very thin, thick, and non-breaking space no longer glue the words. A dash, a horizontal bar, and a minus written as a name are those marks. A soft hyphen and an em dash already were. Writing the ampersand out in front of the name still leaves the letters.
- **A picture address inside another function cannot fetch a remote file.** `image()` and `image-set()` are read with the parentheses matched, so `type()`, a gradient, or `rgba()` no longer hides the address. A variable inside that call is refused. A data image stays, including one that names its type. Colour stays. Fixed placement in an add-on stays.
- **An RTF table cell or row is a line break.** The words in the next cell no longer run together. A column break already was a line break.
- **An RTF Windows quote or dash is the character.** A hex byte in the Windows-1252 set is the quote, the dash, the bullet, or the euro the page should show, not a control character. A UTF-8 file is read as UTF-8. A character written as one `\u` above the old 16-bit line stays that character. A pair of RTF characters is still one emoji.
- **A Word page break between two runs is a line break.** The words on either side no longer become one word.

Windows installer: Quire-Setup-1.9.9.exe

Play bundle: unchanged, versionName `1.0.1`, versionCode `2`.

---

# Quire 1.9.8 — The name is the character

Released 13 October 2026.

- **A named space is a space in the count.** An em space, an en space, a thin space, and the other named spaces no longer glue the words. A tab or a new line written as a name does the same. A soft hyphen stays a soft hyphen. A dash written as a name is that dash. A dictionary line uses that same reading. A numeric space already did. Writing the ampersand out in front of the name still leaves the letters.
- **A data image cannot hide a remote picture beside it.** `image()` and `image-set()` drop an unquoted address even when a data image is quoted in the same call. `src()` and `url()` stay only when the whole address is one data image. A slash pair inside that image stays. A semicolon inside it no longer cuts the page style in half. Colour stays. Fixed placement in an add-on stays.
- **An empty Choice no longer drops the only copy of a text box.** The older copy is skipped only after the Choice has written something. A Choice that already has the words still skips that older copy.
- **An RTF column break or section break is a line break.** A page break already was. The words on either side no longer run together.

Windows installer: Quire-Setup-1.9.8.exe

Play bundle: unchanged, versionName `1.0.1`, versionCode `2`.

---

# Quire 1.9.7 — The page stays put

Released 13 October 2026.

- **A table no longer fetches a picture from the old background attribute.** A row, a cell, or the table itself was still a remote image. A data image stays. A link no longer pings a second address when it is clicked.
- **A Word mark between two runs keeps the words apart.** A positional tab, a separator, and a symbol were skipped, so the words on either side became one word. A tab was already a space. A symbol that names a character is that character.
- **An RTF dash, quote, bullet, or space is the character.** Those marks were dropped, and the words on either side became one word. A soft hyphen stays a soft hyphen. A no-break hyphen is a hyphen. A page break is a line break.
- **A link off the writing page does not move the window.** The facing page and print preview follow the same rule as the editor. Another port on this machine is not the desk. Modifier-click still opens the one address outside Quire.

Windows installer: Quire-Setup-1.9.7.exe

Play bundle: unchanged, versionName `1.0.1`, versionCode `2`.

---

# Quire 1.9.6 — One copy of the words

Released 12 October 2026.

- **A Word text box is no longer written twice.** The older copy that Word keeps beside the drawing is skipped when the drawing is already there. A box that only has the older copy still comes across. The words after the box stay.
- **A Word hyphen stays a hyphen.** A no-break hyphen is a hyphen, and a soft hyphen stays between the two halves. They no longer become one word.
- **`src()` cannot name a remote picture.** It is treated like `url()`. A data image stays. An unquoted address inside `image()` is refused as well. Fixed placement in an add-on stays.
- **Other numeric spaces count as spaces.** A narrow space, an em space, and an ideographic space no longer glue the words. `&#160;` already did not.
- **Pasted HTML is read the same way an opened HTML file is.** A remote picture, a script, or a cover style does not come in with the paste. Bold, italic, a link, and a picture already on the page stay.

Windows installer: Quire-Setup-1.9.6.exe

Play bundle: unchanged, versionName `1.0.1`, versionCode `2`.

---

# Quire 1.9.5 — The same words, still

Released 12 October 2026.

- **An add-on comment can no longer name a remote sheet or picture.** A comment split inside `url` or `@import` is read before the check. `image-set` and `image` with a remote address are refused, on the page and in an add-on. A data image stays. Fixed placement in an add-on stays.
- **A Word text box no longer drops the words after it.** The writing inside the box stays, and so does the writing that follows it. A tab, a line break, a revision, and a field code are unchanged.
- **The Windows shell opens the address the page already checked.** A backslash is not handed across as written. A mail link with a tab, or a unicode line break, is refused. An ordinary https link and an ordinary email stay.
- **A numeric non-breaking space is a space in the count.** `&#160;` no longer glues the two words. `&nbsp;` already did not.
- **Desk search folds letters the same way Find does.** The computer's language no longer makes `I` and `i` disagree. Turkish still types as itself on the page.

Windows installer: Quire-Setup-1.9.5.exe

Play bundle: unchanged, versionName `1.0.1`, versionCode `2`.

---

# Quire 1.9.4 — The lock holds the page

Released 11 October 2026.

- **Find waits for the passcode.** Ctrl+F, Ctrl+H, and Find in the Edit menu no longer count or replace words on a locked page. The page menu's Change recipe waits as well. Pin, move, export, print, and delete already did.
- **A desk-wide filter no longer lists a locked title.** A date or a size, with or without words in the box, follows the same rule as Find. Inside the folder you already opened, the title still shows with "Locked page."
- **An RTF group puts the character width back.** A group that changed `\uc` no longer leaves a question mark after the character when the group ends.
- **A Word tab or break written as a pair keeps the space.** A tab or a line break with a closing tag no longer glues the words. A self-closing tab was already kept.
- **The plain text of a page reads a numeric character.** Word count, the page list, and a text export see the character the page shows. A numeric mark such as `&#60;` is that character. A written `&amp;lt;` is still the letters `&lt;`. `&` is still decoded last.
- **A link is still one address.** A mail link with an encoded line break is refused, and a web address cannot hide a different host behind a username. An ordinary https link and an ordinary email stay.
- **The Windows window stays on the desk.** A link cannot navigate the window away. A new window was already refused. Modifier-click and the link chip still open one address outside Quire.

Windows installer: Quire-Setup-1.9.4.exe

Play bundle: unchanged, versionName `1.0.1`, versionCode `2`.

---

# Quire 1.9.3 — The same page, still

Released 10 October 2026.

- **A page style can no longer cover the desk through a variable or an old sticky name.** A position on the page is only static or relative. A bad escape no longer stops the page from opening.
- **An add-on still cannot name a remote sheet.** Escapes are read before the check. Fixed placement in an add-on still works.
- **A dictionary line no longer throws on a lone surrogate.**
- **RTF and Markdown export read the page the same way HTML export does.**
- **A wider phone no longer parks the ruler on the sheet.**

Windows installer: Quire-Setup-1.9.3.exe

---

# Quire 1.9.2 — The page stands upright

Released 9 October 2026.

- **A phone can write without being turned sideways.** The letter page fits the width of an upright screen and scrolls. It is no longer an 8.5 inch sheet clipped to the left edge.
- **Desktop is 1.9.2.** The Windows installer is `Quire-Setup-1.9.2.exe`.
- **The Play build is 1.0.1.** versionName `1.0.1`, versionCode `2`.

Windows installer: Quire-Setup-1.9.2.exe

Play bundle: versionName 1.0.1, versionCode 2

---

# Quire 1.9.1 — The same desk, looked at again

Released 9 October 2026.

- **An imported style still cannot cover the desk.** A comment or a CSS escape no longer brings back fixed, absolute, or sticky placement, or a viewport size. Colour, type, a relative picture offset, and a filter or turn stay. An add-on can still restyle the desk.
- **A picture edit stays a filter or a turn.** An escaped `url()` is dropped with the other remote picture addresses.
- **Word import keeps a tab and a line break inside a paragraph.** The words on either side are not glued together. Struck-out revisions and field codes stay out. An emoji is still kept.
- **An RTF picture no longer throws the reader off.** The bytes after `\bin` are skipped, including a brace. The writing after the picture stays.
- **A folder's size and last edit ignore Trash.** A page or a folder you already removed does not make the folder look larger or newer. Delete, restore, and empty trash are unchanged.
- **A written `<` is not counted as `<`.** The plain text of a page decodes `&` last, the same way export already did.
- **A backup sheet that is not text becomes a blank sheet.** It does not throw, and it does not move the sheets beside it.
- **The eight checks from 1.8.13 stay.** The passcode is still a screen gate. Backups stay plaintext.

Windows installer: build `Quire-Setup-1.9.1.exe` from this source. The copy on disk before this release is still `Quire-Setup-1.9.0.exe`.

Play bundle: unchanged, versionName `1.0`, versionCode `1`.

---

# Quire 1.9.0 — Ready to publish

Released 8 October 2026.

- **Desktop is 1.9.0.** The Windows installer is `Quire-Setup-1.9.0.exe`. It includes the 1.8.13 checks.
- **The Play build is 1.0.** versionName `1.0`, versionCode `1`. The phone shows 1.0. A later desktop number does not change the store listing.
- **Android sync no longer asks Windows for `npx`.** The page was already built. The sync now runs through Node, so `npm run build:android` can finish.
- **The eight checks from 1.8.13 stay.** A stale sheet cannot grow the notebook. Find agrees across a line break. A zip is read from its directory. Word import keeps an emoji. PDF Latin text asks for WinAnsi. An imported style cannot cover the desk. A link is one web address or one email. A passcode check walks the whole digest. The passcode is still a screen gate. Backups stay plaintext.

Windows installer: Quire-Setup-1.9.0.exe

Play bundle: versionName 1.0, versionCode 1

---

# Quire 1.8.13 — The same page, checked twice

Released 8 October 2026.

- **A stale sheet number no longer grows the notebook.** Saving only replaces a sheet that is still there, so a removed sheet cannot come back as a blank extra page.
- **Find agrees across a line break.** The open sheet keeps a break the same way the other sheets do, so the letters on either side are not one word. Overlapping matches are still counted. Replace All still steps through without eating the same letters twice.
- **A zip is read from its directory, not from the first lookalike header.** A `PK` signature inside a file no longer cuts the file short. The 40 MB cap counts decoded bytes, the 80-file cap stays, and a path that climbs out of the archive is still refused.
- **Word import keeps characters past the old 16-bit line.** An emoji stored as a numeric character stays. A null, a surrogate, or a code that is not a character is dropped. Ordinary paragraphs are unchanged.
- **PDF Latin text asks for WinAnsi.** Accented letters are no longer stored as WinAnsi bytes on a font left in Standard encoding. Letters outside that set are still drawn as a picture.
- **An imported style cannot cover the desk.** Fixed, absolute, and sticky placement, and viewport sizes, are dropped from page styles. Colour, type, a relative picture offset, and a filter or turn stay. An add-on can still restyle the desk.
- **A link is one web address or one email.** A second address after a line break is not opened, on the page or by the Windows shell. `javascript:` and `file:` stay refused.
- **A passcode check walks the whole digest.** The passcode is still a screen gate, not encryption. Pages and backups stay plaintext. Wrong guesses still wait, and the wait still grows.

Windows installer: Quire-Setup-1.8.13.exe

---

# Quire 1.8.12 — A phone can reach the desk

Released 8 October 2026.

- **The File menu is on the phone.** Open, backup, transfer, and trash are no longer desktop-only. Keyboard shortcuts stay off the phone menus.
- **Focus is on the page header** on a small screen, not only on a wide one.
- **The keyboard shortens the desk** instead of covering the last lines. Android resizes the window when the keyboard opens.
- **Toolbar buttons are large enough to tap.** Search fields use a text size that does not jump the page when focused.
- **Export and share write into the folder Android is allowed to hand out.** A shared file is no longer stored where the share sheet cannot see it.
- **The Play listing uses the real version.** This build is versionName 1.8.12, versionCode 10812. The broad photo-library permission is not requested. The camera is still offered when you insert a picture, and a phone without a camera can still install.
- **Writing, the passcode, and backups are unchanged.** The passcode is still a screen gate. Backups stay plaintext.

Windows installer: Quire-Setup-1.8.12.exe

---

# Quire 1.8.11 — The same answer everywhere

Released 7 October 2026.

- **Find counts the same hits on every sheet.** Overlapping matches, including a character past the old 16-bit line, are reported on the sheet you are on and on the ones you are not. Replace All still steps through without eating the same letters twice.
- **A sheet number that no longer exists is pulled back.** Opening a page, or removing a sheet, cannot leave Find and the save pointed past the last sheet, and a bad index cannot invent a run of blank sheets.
- **A Windows server that keeps answering with an error is started again,** the same as one that stops answering. Five bad answers, then a flush, then a restart.
- **Android Back waits until the notebook is written,** up to a few seconds, instead of leaving on a short timer.
- **Quill’s word lists give up after 8 seconds,** the same as grammar.
- **An opened zip cannot expand without a limit.** Inflation stops at the same 40 MB cap as the file itself.
- **Imported picture styles can only be a filter or a turn.** A saved page cannot use that style to cover the desk. Odd picture addresses (`file:`, `blob:`, and the like) are dropped.
- **PDF keeps letters it used to turn into a question mark,** by drawing that line. Latin text stays real text.
- **Word export keeps pictures** that already live on the page. The old Word HTML export is cleaned the same way as the web page export.
- **The passcode is still a screen gate, not encryption.** Pages and backups stay plaintext.

Windows installer: Quire-Setup-1.8.11.exe

---

# Quire 1.8.10 — The window opens

Released 7 October 2026.

- **The desk opens again.** The 1.8.9 window policy blocked the page's own startup script, so the installed app stayed blank. That script is allowed. Remote scripts still are not.

Windows installer: Quire-Setup-1.8.10.exe

---

# Quire 1.8.9 — Keep the last keystroke

Released 7 October 2026.

- **A stalled Windows server no longer reloads the desk under your hands.** Health checks ignore sleep and a single bad answer. Five misses are required before the local server is restarted, and the page is written first. A server that exits on its own does the same. Only an HTTP 200 counts as “up.” A busy port is named only when something is already listening.
- **Delete, duplicate, a new folder, and restore write the page on screen first.** The last half-second is not left in the debounce. A sheet split still cancels the page timer, not the title.
- **A failed desk read is not saved as a new Welcome.** Quire stays on the “could not be read” screen instead of writing a seed over the notebook already on this device.
- **The passcode is still a screen gate, not encryption.** Pages and backups stay plaintext. A wrong guess now waits, and the wait grows. The overlay says the file is not encrypted.
- **Imported HTML is tighter.** Scriptable SVG data URLs, `srcset`, form actions, `javascript:` image links, highlight colors, and `url()` / `expression()` in styles and add-on CSS are dropped. The Windows window has a content policy. Android no longer allows mixed content, and Android backup of the app data is off.
- **Paste from the Edit menu is text.** A copied `<img onerror>` is not parsed as markup.
- **Open keeps Word paragraphs and skips RTF font tables.** A `.txt` is text even if it mentions `<html`. A zip over 40 MB, or a path that climbs out of the archive, is refused. A backup with a null page is skipped. Restoring a desk does not roll a newer Desk revision back unless the backup is newer.
- **An empty table, rule, or checklist is not a blank sheet.** The second copy of “Name copy” is “Name copy 2.” Move to shows the folder path. New page and new folder wait if that folder is locked. Find reports overlapping matches. Hardware Back on Android can leave the app, and it writes first.
- **Grammar and Quill give up after 8 seconds** instead of waiting forever.
- **Pictures over 25 MB are refused. A GIF over 8 MB is refused** instead of frozen.
- **PDF can still turn letters outside Latin-1 into a question mark. Word export still leaves pictures out.** Those were left as they are.

Windows installer: Quire-Setup-1.8.9.exe

---

# Quire 1.8.8 — Safer opens

Released 25 September 2026.

- **Opening a link from the page only goes to a normal web address.** A click opens http or https. Other kinds of links are refused the same way the in-app open already was
- **Links you paste or autolink in the editor stay web or email** — not ftp, tel, and the like
- **If the local Windows server stops answering with an error, Quire counts that toward starting it again,** the same as a timeout
- **Windows builds: the test suite actually runs the script tests now.** A couple of symlink checks skip when Windows blocks symlinks
- **Lint no longer scans the packed release folder**
- **Small cleanups** in ambient sound and auth parsing

Windows installer: Quire-Setup-1.8.8.exe

---

# Quire 1.8.7 — The whole page

Released 24 September 2026.

- **A full sheet turns when the desk is scaled.** The cut now uses the same size you see, so a fitted window no longer scrolls inside the page, and zooming in does not turn too early
- **Export, print, and backup keep the last keystrokes.** File, the page menu, and Desk write the page that is on screen, not the one from half a second ago. Ctrl+S already did
- **Restore desk replaces the open page.** The page you were typing is not written back over the restored copy
- **Remove on a blank sheet checks again.** Words you just typed are not flushed and then deleted
- **Closing waits, and asks if the save did not finish.** A failed save, or one that is still going after a longer wait, offers to keep Quire open
- **GIFs stay in motion,** including ones larger than a small photo. A GIF over 8 MB is refused instead of frozen. A transparent WebP or PNG keeps its clear background
- **Find and Replace cover every sheet** of the page. What you type is text, so `<` and `&` are not turned into markup
- **Mute stops the level meter.** Ctrl+M and the speaker quiet the room and the meter. Turning the room sound off still does both
- **“I mean …” is not a definition.** Define, “what is,” and “look up” still are
- **A line break inside a paragraph** no longer shifts a grammar fix onto the wrong words
- **Word export keeps tables** as tables. Pictures are still left out
- **PDF keeps an empty sheet,** and a filter or rotation on a GIF shows on that page. Letters outside Latin-1 can still appear as a question mark
- **Definitions read as words.** Ampersands and quotes are not left as dictionary codes
- **Links must be a web address or an email.** A `javascript:` link is refused. An imported page does not fetch a remote image hidden in a style
- **If the Windows server stops answering after startup, Quire starts it again.** A crash before the first page is ready is tried once more. The passcode is still a screen gate. It does not encrypt the page

Windows installer: Quire-Setup-1.8.7.exe

---

# Quire 1.8.6 — The last line stays

Released 24 September 2026.

- **Leaving a sheet keeps the last keystrokes.** Adding a sheet, turning the page, or opening another page within the half-second save no longer drops what you just typed. A title change is kept the same way
- **Quill’s greeting no longer covers the desk.** It sits in the corner. Escape, a click on the page, or Close dismisses it. Never show again still keeps it away next time
- **A failed save says so.** The header stays on “Could not save” instead of “Saving” when the write does not land
- **Large GIFs are reduced** the way large photos already are, so a few animations cannot fill the desk. A small GIF is left as it is
- **Saves reuse one database connection** instead of opening a new one on every keystroke pause
- **A new desk’s Welcome** is dated the day you first open Quire, not 12 September 2026
- **Open needs a folder.** If the desk has none, Quire makes one and puts the file there. It does not say the file opened when the page was never created
- **Grammar sends the sentence you are in**, not the whole sheet. A fix that cannot find its place is not pasted at the cursor. Quill does not send a selection out unless you ask it to polish. A definition tries another dictionary if the first one is down
- **Suggestions are typed as text.** A grammar or Quill line that contains `<` or `&` is not treated as markup
- **RTF keeps emoji and other characters above the old 16-bit line**
- **PDF starts a new page for each sheet** and uses the page size from Desk. Letters outside the Latin-1 set can still appear as a question mark
- **Word lists keep their bullets.** Pictures are still left out of the Word file
- **If the Windows server stops after startup, Quire starts it again.** The message names a busy port only when the port is actually busy. Closing while the first page is still loading waits for the save. Desk settings are written to the side, then moved into place, so a crash mid-write does not leave a half file
- **Turning the room sound off stops the level meter** as well as the audio
- **The passcode is still a screen gate.** It does not encrypt the page. A locked page is still plain text on this device

Windows installer: Quire-Setup-1.8.6.exe

---

# Quire 1.8.5 — The next sheet


Released 23 September 2026.

- **A full sheet turns the page.** A long paragraph now continues on the next sheet. A picture taller than the page stays where it is, instead of trapping the rest of the writing
- **A split stays split.** The page that overflowed is not pasted back onto sheet 1, so the same words are not written twice
- **Quitting waits for the save.** If a save is already running, Quire waits for it and tries once more if the write fails. The window is not told the save finished until the notebook is actually stored. The header says “Saved on this device” only after that write, and stays on “Saving” if it does not
- **Word files open as words.** Ampersands and quotes are no longer left as `&` and `"`. A Word file that stores its size at the end of each part is read through, including the document
- **An older Desk file** cannot replace a newer theme, dictionary, or word aim when both copies are already on this computer
- **Startup does not wait forever.** If the local server never answers, or port 4173 is already taken, Quire stops and says so
- **PDF** places pictures where they sat in the writing, and sizes them to the page instead of shrinking them twice. Letters outside the normal Latin set can still appear as a question mark
- **A personal theme** is the desk you see when Quire opens, not a flash of Dark first
- **Export** separates sheets with a new line, from the File menu and the page menu, so the last word of one sheet does not stick to the first word of the next
- **Remove from the spelling book** no longer claims success when Windows cannot drop the word yet. The passcode is still a screen gate: it hides a page on this device, and it does not encrypt the notebook or a backup

Windows installer: Quire-Setup-1.8.5.exe

---

# Quire 1.8.4 — Keep the ink

Released 23 September 2026.

- **Closing the window keeps the last keystrokes.** A save that was still waiting is written before Quire quits. Closing again while that write is running waits, instead of throwing the window away
- **Ctrl+S saves the page** on this device. It no longer exports a Word file. Export stays in the File menu. Cancelling a save dialog is not an error
- **Replace All stops.** Replacing “cat” with “catalog” no longer runs forever
- **Sheets keep their recipe and ribbons** when a page overflows or a blank sheet is removed
- **Trash restore is more careful.** Restoring a folder does not bring back pages you trashed on their own, and it does not restart the 30 days for things already in Trash
- **Welcome is left alone.** Upgrading no longer replaces writing on “Welcome to Quire”
- **The daily word count** starts over when you change sheets, so a long sheet is not counted twice
- **Find** can see a word that is half bold or half highlighted
- **Grammar fixes** land on the right words after the first paragraph
- **A locked page** must be unlocked before Delete or Move, same as export and print. The passcode is still a screen gate, not a lock on the file
- **Your dictionary** is loaded again when Quire opens on Windows, and Quill’s polish skips those words. Removing a word takes it out of the spelling book
- **An older Desk file** cannot roll back a newer theme, dictionary, or word aim
- **One Quire window.** A second launch focuses the window you already have, instead of two copies writing one desk
- **Print** opens on the sheet you are writing and prints that sheet unless you turn off “This sheet only”
- **Open** keeps characters from Word and RTF instead of showing the raw codes or doubling them
- **Word export** no longer prints the same paragraph twice, and it keeps bold and italic
- **PDF** no longer swaps later pictures for earlier ones, and letters outside plain English no longer break the file
- **Quill** no longer treats “meant” as “define” or “prefix” as “fix”. Polish and definitions say when a sentence leaves the device. The notebook itself does not

Windows installer: Quire-Setup-1.8.4.exe

---

# Quire 1.8.3 — Trash from Desk


Released 22 September 2026.

- **Desk → Trash** — the Trash button in Desk settings opens the same list as File → Trash, including archived pages and folders

Windows installer: Quire-Setup-1.8.3.exe

---

# Quire 1.8.2 — The room stays quiet


Released 22 September 2026.

- **Mute stays muted** — creating a folder or a page, or renaming either one, no longer turns the room sound back on if you had muted it. Mute (or Ctrl+M) still toggles it. Dragging the volume slider still brings it back.

Windows installer: Quire-Setup-1.8.2.exe

---

# Quire 1.8.1 — Bookmarks, notes, and a page menu

Released 18 September 2026.

- **Color bookmarks** — select a letter, word, or passage and mark it Wine, Moss, Gilt, Sky, or Umber. The toolbar lists them so you can jump back
- **Notes** — add a note to a selection. A number in brackets sits beside it; hover the number to read the note. The Notes tab in the toolbar holds every note on the sheet
- **Right-click menu** — cut, copy, paste, select all, look up a word, narrate, add to dictionary, highlight, bookmark, add a note, and Quill (Shorter, Clearer, Fleshed out, Polish, Better word)

Windows installer: Quire-Setup-1.8.1.exe

---

# Quire 1.8.0 — Desk extras

Released 16 September 2026.

Writing tools that stay on this device.

- **Ink-saver print** — optional black type on white paper, and grayscale pictures, in print preview
- **Headers and page numbers** on printed sheets
- **PDF keeps pictures** — File → Export as PDF embeds the images on the page
- **Tables** — insert a 3×3 table from the toolbar; add or remove rows and columns
- **Transfer to another device** — save a zip on this computer, restore it on the phone or PC. Nothing goes through the internet
- **Journal date** — a new Journal page starts with today's date
- **Lock** — a passcode on a page or a folder. The passcode never leaves this device, and Quire cannot recover it
- **Two-page spread** — the next sheet sits beside the one you are writing
- **Add to dictionary** — selected words stay on this device and skip grammar marks
- **Quill** — can flesh out a short line in your voice; Shorter, Clearer, Fleshed out, Polish, Better word
- **Quill's face** — a white quill on black, with googly eyes
- **Rain** — blue-grey paper over a black desk; opening storm with rain, splashes, and distant thunder

Windows installer: Quire-Setup-1.8.0.exe

---

# Quire 1.7.0 — Android

Released 16 September 2026.

Quire is now a phone app as well as a Windows notebook.

- Android app via Capacitor (same desk, pages still on this device)
- Camera and gallery when you insert a picture
- Export and backup use the Android share sheet
- Phone layout: folders and pages first, letter sheet second, rulers tucked away
- System back key leaves a page, then the app

See ANDROID.md. Windows installer: Quire-Setup-1.7.0.exe

---

# Quire 1.6.3

Released 13 September 2026.

A cozy trust fix: your desk remembers how you left it.

- **Theme & Desk settings** survive a full quit and reopen (Navy, Dark, Light, Leather, ambient, opening scenes, and the rest)
- **Opening ritual** follows the theme you saved — not a Dark flash-default
- Pages and notebooks still live in the same local desk store

---

# Quire 1.6.2 — Cozy openings

Released 13 September 2026.

Each built-in theme now opens with its own quiet scene and room sound, then fades onto the desk.

- **Navy** — a wave wash; ocean and distant birds
- **Dark** — a moon and a paper owl; night insects and a soft hoot
- **Light** — plate, bagel, and coffee handed to the desk; café room tone
- **Leather** — the familiar falling leaves and wind chimes
- Esc skips the opening; reduced motion shows a still card
- Room sound follows the theme and crossfades when you change it

---

# Quire 1.6.1

Released 13 September 2026.

A small trust fix for the Desk ritual release.

- **About / shelf version** — Quire now shows the real app version (1.6.x) instead of a stuck 1.5.1 label

Installer: Quire-Setup-1.6.1.exe

---

# Quire 1.6.0 — Desk ritual

Released 13 September 2026.

A quieter writing posture for the desk you already know.

- **Page recipes** — New page asks what you are writing (Letter, Journal, Poem, List, Freewrite). Change recipe later; your words stay.
- **Ink only** — Just paper and typing. Hides borders, rulers, and picture chrome. Stacks with Focus; Esc still leaves Focus only.
- **Page map** — Jump to Heading 1–3 on this sheet (“On this page”).
- **Ribbon bookmarks** — Place a ribbon at the caret, jump back, or untie it.
- **Read back** — Local text-to-speech from caret or selection. Voice and pace live in Desk settings.

No cloud writing, no collab chrome. Quill stays a local helper.

Installer: Quire-Setup-1.6.0.exe

---

# Quire 1.5.1

Released 13 September 2026.

A calm follow-up to the Cozy Update.

- Chime dial sits in the bottom bar, centered between word count and zoom
- Desk → Wind chimes off hides the dial as well as the sound
- The falling-leaf opening fades into the desk instead of cutting
- Quill greets from a center popup: Close, or Never show again
- Quill’s chat stays closed until you open the feather in the toolbar
- Starter desk keeps only Welcome to Quire; sample pages are gone

Installer: Quire-Setup-1.5.1.exe

---

# Quire 1.5.0 — Cozy Update

Released 13 September 2026.

A quieter desk you can trust. Pages still live only on this computer.

- Opens on the last folder, page, sheet, cursor, and zoom
- Deleted pages and folders wait in Trash for 30 days
- File → Backup desk / Restore desk (local zip)
- Ctrl+F find, Ctrl+H replace
- Gentler Focus, typewriter scroll, daily word aim
- Soft looping wind chimes with a corner volume dial and Ctrl+M mute
- Falling leaves on launch, timed with the chimes
- Quill, a writing aide in the toolbar
- Welcome page rewritten as a field guide

Installer: Quire-Setup-1.5.0.exe

---

# Quire 1.4.0

Released 13 September 2026.

## Print
- File → Print preview (Ctrl+P) shows the page as a letter sheet before it hits the printer
- Walk pages with arrows, switch Portrait or Landscape for this print job
- Print sends only the page, not the whole Quire window
- Esc closes the preview

---

# Quire 1.3.0

Released 12 September 2026.

## Folders
- Folders can stack inside other folders, as deep as you want
- A folder can hold more folders and pages
- New folder, New folder inside, Move into, and Delete (including nested contents)
- The left shelf is a tree you can expand and collapse

## Color coding
- Color any folder from its ⋯ menu (swatches or a custom picker)
- Color any page from the small circle on the page list

## Search and filters
- Search bar looks through folder names and page text
- Filter by date created, last updated, and file size (small / medium / large)
- Sort by last updated, date created, file size, or name

## Pictures
- Word-style layout: Inline with text, Wrap text, Break text, Behind text, In front of text
- Text margin slider around pictures
- GIFs stay moving when you edit them (crop is skipped so frames are not frozen)
- Watermark is real overlay text, not just a faded picture
- Hover a picture to show corner handles and drag to resize
- Click a picture to select it and show Picture tools
- Drag the picture (not a corner) to move it on the page
- Pictures no longer sit behind a divider line from the writing

## Fixes
- New blank pages stay a full 8.5 × 11 in letter instead of shrinking
- Behind / In front of text pictures stay in that layer while you drag them
- File size in search is counted once, not twice

---

# Quire 1.2.0

- Real letter page (8.5 × 11 in portrait, landscape from Page)
- Inch rulers with cursor readout, on by default
- File / Edit / View / Help menus
- Open and export .DOCX, .DOC, .PDF, .TXT, .RTF
- Look up word: pronunciation, type, definition, example, synonyms, antonyms
