# SBI Metaverse Branch

A two-storey bank branch you can walk through in the browser, on a computer, a phone or a
VR headset. Visitors learn how a branch works and practise everyday banking with pretend
money, in English, Hindi or Marathi.

**Open it: https://krish2nd.github.io/3d-branch/**

> Unofficial demo. It is not affiliated with or endorsed by State Bank of India. No real
> account, card or money is involved. Rates, limits and rules are for practice and can be
> out of date.

## Contents

- [What's new](#whats-new)
- [Why it exists](#why-it-exists)
- [Features](#features)
- [Controls](#controls)
- [Privacy](#privacy)
- [How it is built](#how-it-is-built)
- [Android APK conversion brief](ANDROID_APK.md)
- [Run, test and publish](#run-test-and-publish)
- [How it grew](#how-it-grew)
- [Known limits](#known-limits)
- [Credits](#credits)

## Android APK conversion

Turning this into an Android APK? Start with the
[conversion brief](ANDROID_APK.md): every problem reported against the web
version (freezing, heating, graphics defaults, Autopilot going berserk,
mobile map, and the full visual checklist), why each happened, the logic
that fixed it, what Android genuinely adds (battery temperature, thermal
status, display/game-mode control), and the ship-gate checklist. The web
code stays the source of truth until the brief says otherwise.

## What's new

Every update is written here, newest first.
### 23 December 2026 (R173) — Cooler running, nothing turned down: stored-noise sea, locked still parts, shadow map only when something moved
Three heat savings that change no setting and no look. The sea's swell sparkle was computed with about a dozen hash-noise calls per pixel; it now samples a stored noise picture like the sky clouds (R171), so the wave pattern shifts slightly at the same quality — facing the bay was one of the hottest views on phones. Every part of the scene that never moves again (walls, roads, trees, parked scenery…) now locks its matrix once instead of being recomposed sixty times a second; anything that does move — doors, lifts, flags, boats, traffic, steering wheels, people — stays fully alive, and skinned figures are never touched. And the sun's shadow map re-renders only when a caster inside its frustum actually moved (or the sun crept), with a one-second backstop — previously it re-drew on every single frame even when the whole scene stood still. Busy moments (someone walking through the branch) still refresh it every frame, exactly as before.
### 29 December 2026 (R172) — Textures compressed as KTX2: less graphics memory, sharper people on phones
The model pictures (people, luxury cars, boats) are now stored as KTX2 (Basis Universal) instead of JPG/PNG/WebP. On phones the pictures stay compressed in graphics memory instead of unpacking to full RGBA — roughly a quarter of the bytes on GPUs with ASTC/ETC support — so the lean-mode caps for people rise (guide 2048, crowd 1024 instead of 1024/512) at no extra memory cost; devices without compressed-texture support keep the old caps and pick a smaller embedded copy instead. Trees are untouched (the code reads their pixels). Geometry, materials and sizes are byte-identical apart from the pictures; the converter is kept at tools/to-ktx2.py. Costs: about 8 MB more on the first download, a 0.6 MB transcoder, and a whisper of softness on the finest detail. Desktop rendering is unchanged apart from the same transcoded pictures. Diagnosis and conversion by Claude.
### 29 December 2026 (R171) — Cloud straps fixed: noise stored as a picture, not computed per pixel
The straight straps seen in the sky on some phones (notably the Nord 5) came from the cloud shader's hash maths: fract() of large products rounds differently on some mobile GPUs, so the “random” values line up into bands instead. Clouds now sample a small stored noise texture (generated deterministically at startup, identical on every device), warped so no grid shows. Two separate sky bugs rode together — the giant SV panels of R170 and these hash straps — both are now fixed. Diagnosis by Claude.
### 29 December 2026 (R170) — Grey sky patches traced to the SV import, fixed at the root
The smoky grey sky since the Revuelto SV arrived (R165) was two of its body panels stretched to roughly 30 km across the sky. The SV is a meshopt-quantized model whose positions store −1…1 as whole numbers; the wheel-splitting code copied those raw numbers as if they were metres, exploding the panels. It now unpacks attribute components properly — verified on the model file itself (old copy: 65,534-unit panels; fixed: ≤2). The Draco-compressed cars were never affected. The cloud-shader churn of R167–R169 was chasing the wrong suspect; R169's restored two-deck clouds stay as the long-standing look. Diagnosis by Claude.
### 29 December 2026 (R169) — Sky patchiness traced and fixed at the root
The patchy sky was not from the recent car work — neither the R165 import nor the R166 POV fix touched a single sky line (verified in git). Tracing blame, the warped-puffs cloud shader was swapped in during commit 0f252a4 on 25 December, hours before the R20 supercars landed; its domain warp and stretched wisp layer are what smear clouds into streaky patches. That one cloud block is now restored to the calm two-deck version that preceded it — the rest of the sky shader is byte-identical to before, clouds still drift, and sunset/night/rain coverage is unchanged.
### 29 December 2026 (R168) — R167 sky rolled back
The rebuilt sky in R167 looked worse, so it is rolled back wholesale: the sky shader and day colours return exactly to the R166 version. Everything else from R167 onward is untouched.
### 29 December 2026 (R167) — Sky rebuilt: smooth gradient, drifting dry clouds
The sky read patchy — clouds stretched into streaks at the horizon and ended in a hard cut line, coverage came in blotches, and the gradient banded. It is rebuilt: a deeper zenith fading to a paler horizon with stronger dithering against banding, a true-sized sun disc with a tight hot core and halo, and — for a normal day — scattered dry fair-weather clouds: soft puffs with eroded edges, shaded grey on the side away from the sun, drifting on the wind with a faster layer of high wisps above them, dissolving into the haze at the horizon instead of cutting off. Sunset keeps its warm clouds and rain its full overcast through the same coverage dial.
### 29 December 2026 (R166) — POV driving view fixed: real interiors, a finished cockpit
Sitting in a car in the POV view used to show a generic prop cockpit — a simple dash in front and nothing at all behind the driver — hidden inside every car alike. The luxury models now show their own modelled interiors in POV: the camera sits at each car's measured seat (correct side, height and place), the shells are double-sided so roof, pillars and rear cabin read from inside, and the third-person tilt wheel tucks away so it never doubles the model's own wheel. The built cars keep the prop cockpit, now finished front and back — rear bench with headrests, C-pillars, parcel shelf, front seatbacks and sun visors behind you; a centre screen, vents and bright dash trim in front — and its wheel and dials flip to the car's own steering side.
### 29 December 2026 (R165) — Lamborghini Revuelto SV joins the west car park
A second Revuelto takes a bay in the west car park, between the Estoque and the F40: the Revuelto SV, a procedural replica by alvarodesigns34 (github.com/alvarodesigns34/lamborghini-revuelto), turned to face the same way as the rest of the fleet with its seat and steering wheel measured from its own geometry. It arrives in Obsidian black with Rosso SV accents; repainting recolours the black paint and leaves the red accents alone. Like the other luxury models it loads one at a time after the street cars, with the hand-drawn profile car standing in until it arrives.
### 29 December 2026 (R164) — R163 ramp rolled back; the person glides up the stairs
R163 steadied the camera on a virtual ramp, but the visitor's body still popped 15 cm on every tread — now visibly bouncing against the steady camera, which felt worse. That change is rolled back. Instead, the person themselves now glides: on the stairs the body's height follows a smooth slope through the tread centres (easing flat at each flight's foot and into the half landing), so there is no per-tread pop for anything to react to, and the camera simply follows the already-steady body. Feet stay within about 7 cm of the tread under them, hidden by the walk cycle. The POV eye height rides the same smooth height on the stairs. Cars, mirror view and sitting are unchanged.
### 29 December 2026 (R163) — Staircase camera rides a smooth ramp
R162 eased the camera's response to each step, but the scene still trembled faintly while climbing — the camera was still reacting to the steps themselves. The camera now treats the staircase as a smooth virtual ramp: while you are on the stairs, the camera — and, in the POV view, your eye height — glides up and down the slope while your body alone steps over the real treads, so the whole branch stays steady and only you move. On the stairs the camera also keeps a shorter boom and stays inside the stairwell volume, so railings and tread edges no longer pump it in and out. In simulation over both flights, both ways, the worst vertical jolt falls from about 0.7 cm to 0.2 cm and the pitch jolt to 0.3 degrees or less, with no frames inside walls or railings. Cars, the mirror view and sitting are unchanged.
### 29 December 2026 (R162) — Staircase camera shake smoothed out
Climbing or descending the stairs made the whole scene tremble. The visitor's body climbs cleanly; the shake was the third-person camera copying every 15 cm tread as an instant jump — in its height, in its boom length as stair edges pumped it in and out, and in its pitch, because the look target still used the raw stepped body height. The camera now eases its own height over the steps (resetting instantly only on teleports, lifts and cars), eases its boom out slowly after pulling in fast past an obstacle, looks at the same eased height, and eases into its wall-clamp point instead of snapping to it. In simulation over both flights, both ways, the worst vertical jolt falls from about 3.5 cm to 0.7 cm and the pitch jolt from about 2.5 degrees to 0.3 degrees. Cars and POV view are unchanged.
### 29 December 2026 (R161) — Sound, Announcements and Eva Assist gathered into one bar, off by default
The three switches that used to sit as separate full-width rows near the bottom of the menu (Sound and voice, Announcements, Eva walks with me) now live together in one slim segmented bar labelled Sound / Announcements / Eva Assist, placed just above Practice banking — which remains its own separate bar underneath. All three start off: Announcements' saved default is now off, and Sound/Eva get a one-time reset on existing installs, after which your choices are remembered as before. Announcements still brings Sound on with it, as it always has.
### 29 December 2026 (R160) — Rainbow button removed
The Rainbow toggle added in R158 is gone, along with the rainbow sky mode underneath it — it was unnecessary clutter next to Day/Sunset/Night. The Time-of-day row is back to the three times plus the slim Rain pill. (The rainbow that appears in the sky while it is raining is a different thing and stays.) Saved visits that had the old effect switched on simply return to their chosen time of day.
### 29 December 2026 (R159) — Menu buttons slimmed down
The menu's buttons had grown chunky — tall rows, big icons, a very tall Practice banking hero. The whole menu now sits on one slim, premium scale: list rows and switches at 36px with 18px icons and 13px labels, a compact 55px Practice hero, smaller segment cells, a 32px close button and a 16px menu title, with softer shadows throughout. Everything keeps its place and behaviour; the menu is simply lighter to look at and scrolls less.
### 29 December 2026 (R158) — No more getting stuck at the staircase door, Rain joins the time row
The avatar could wedge itself forever in the pocket between a fire door's leaf and its jamb (and on the stair railing corner) and simply stop responding to walking. It now sidesteps out on its own after a moment of pushing, crawls to clearer space if a leaf swings onto it, and repeated traps escalate to bigger escapes — entering and leaving the stairwell on both floors is clear again. Rain has moved up out of the bottom of the menu into a slim pill right beside Day/Sunset/Night in the Time-of-day row (fine rainfall inside deep-blue glass while it is on), so switching it never means scrolling down the menu; it still layers over any time of day. Rainbow likewise sits in that section as its own distinctly styled toggle over any base time. The walk/jump/wave/interact cluster has been pulled in from the screen corners, with Run moved to the inner corner diagonally opposite Interact for the easiest reach.
### 29 December 2026 (R157) — Stray stairwell rod removed
A lone railing post stood in the middle of the half-landing between the two flights with no handrail attached to it. It has been taken out (along with a duplicate post doubled up at the top of the first flight); every remaining post now ends a real handrail.
### 29 December 2026 (R156) — The branch now updates itself while open
A shipped fix could still hide from a visitor whose copy of the branch was already open: the page kept running the old version until the app was fully closed and reopened. The app now checks for a new release whenever it comes back to the foreground (and every ten minutes while open), and when a new release takes over it reloads itself once — so fixes like the R155 staircase sign appear without anyone needing to close anything.
### 29 December 2026 (R155) — Fire Staircase sign refitted
The big green FIRE STAIRCASE sign in the lift lobby was hanging too low (its bottom edge was at eye level) and off to one side of the door, partly floating past the end of the wall and into the walking path. It now sits flush on the wall directly above the staircase door on both floors, clear of the way.
### 29 December 2026 (R154) — Doors and walls are solid now
Fixed the walk-through problems around doors, stairs and glass. Every door's collider now travels with its leaf, so a closed or half-open door genuinely blocks you and an open door is only passable where the leaf has actually cleared the way — no more slipping through a door at 55% open. The blue fire-staircase doors are proper hinged doors now: they are no longer triggered from across the room; you push them open at arm's reach, they swing into the stairwell, and they close behind you. The three emergency fire exits got the same push-to-open, self-closing treatment. The stairwell handrails (previously see-through to the collision system) are solid, so you can no longer drift through a railing between the ground and first floors, and the visitor's body radius was widened slightly so swinging hands no longer poke through cabin glass.
### 29 December 2026 (R153)
By request, the posters above the YONO Assistance desk and over the Foreign Exchange rate board came down, and the First Floor cabin posters were taken off the cabin glass — they now hang only on the solid east wall (MSME loans, MODS term deposits, NRE deposits and Home Loans in one neat row by the print zone). Every advert in the branch now sits flat on a proper wall.
### 29 December 2026 (R152)
Both floors are dressed with real, official SBI product creatives — core SBI only, no subsidiaries (the SBI Life poster came down). Ground floor: savings-account opening and CKYC above the YONO desk, PM-Vidyalakshmi education loan at the loans desk, the YONO banner over the self-service kiosks, Har Ghar Lakhpati RD by the investment advisory side, SBI Premier at the priority lounge, and Gold Loan + World Debit Card posters flanking the entrance. First floor: MODS term deposits at the Wealth RM cabin, NRE non-callable deposits at the NRI RM cabin, festive Home Loans at the Home Loan RM cabin, digital MSME loans at the credit office, and the SBI Forex Card banner over the foreign exchange desk.
### 29 December 2026 (R151)
The emptied back wall wears SBI adverts again — framed Home Loan and Car Loan posters where the security screens hung, an SBI Life poster by the insurance desk, and the vault-door track trimmed to just past the door. On the east wall behind the counters sits the new awards gallery: the Global Finance Best Bank Award 2026 trophy, Chairman Shri Challa Sreenivasulu Setty receiving the World's Best Consumer Bank honours in Bangkok, and his portrait.

### 29 December 2026 (R150) — Sentinel and CCTV screens removed

Per feedback, both screens were taken out of the branch entirely. The SBI
Sentinel headlines TV beside the locker-room door, its tap-to-open app console
and Eva's Sentinel topic are gone (the standalone Sentinel app is unaffected —
only its in-branch mirror was removed). The CCTV monitor right of the vault
door is also removed: the four recorded loops, the video files and the ceiling
bullet-camera props are deleted, with the branch's original dome cameras
restored at those spots. What remains beside the locker room is the vault door
with its (shortened, recessed) sliding track and the small NOW SERVING /
information ticker. This also removes the screens' repaint and video-decode
costs measured in R149.


### 29 December 2026 (R149) — Sharper CCTV recordings, real timestamps, beam fixed

The four CCTV loops were re-recorded at higher resolution and bitrate (720p,
crisper tiles), now with a **real timestamp burned into each recording**
(Indian Standard Time, advancing frame by frame like genuine CCTV footage);
the monitor header clock remains live device time. Measured redraw costs while
fixing this: the CCTV repaint was the heavier of the two screens, so both were
trimmed — Sentinel headlines now repaint at 1 Hz in live-feed mode (was 4 Hz)
and the CCTV composite at ~6.7 Hz (was 8.3 Hz). Finally, the vault door's sliding
track rod — which crossed the top of the monitor — is shortened and recessed to
the wall face, passing behind the screens instead of blocking them.


### 28 December 2026 (R148) — CCTV feeds pre-recorded (performance)

The CCTV monitor no longer re-renders the branch four ways to make its pictures.
Each bullet camera's viewpoint was **pre-recorded as an 8-second loop** (people
walking the lobby, hall, vault corridor and first floor) and the monitor now just
plays the four clips — video decode instead of extra scene renders and readbacks,
so the frame budget the visitor actually uses is untouched. The physical bullet
cameras, tile labels, timestamps and REC indicator are unchanged; the small
NOW SERVING ticker and SBI Sentinel headlines screen are also untouched.


### 28 December 2026 (R147) — Real CCTV camera feed beside the locker room

The duplicated NOW SERVING boards right of the locker-room door are resolved: the
big board is now a **CCTV monitor showing live pictures from four real cameras**
placed in the branch — entrance lobby, banking hall, vault corridor and first
floor. Each feed is rendered from a proper ceiling **bullet-camera prop** (body,
sunshield, lens, status LED) mounted at the exact viewpoint, so the physical
camera and its picture match. Tiles carry camera labels, timestamps and a REC
indicator, refreshing round-robin about eight times a second; people move
through them in real time. The small ticker further right keeps NOW SERVING and
branch information, and the SBI Sentinel headlines screen stays on the door's
left. Tapping the monitor opens its information card; Eva knows it too.


### 28 December 2026 (R146) — The real SBI Sentinel app, on the branch screen

The screen beside the locker room now carries the actual **SBI Sentinel**
cyber-intelligence dashboard (the companion app at
krish2nd.github.io/sbi-sentinel). It fetches the app's published feed and rotates
the top headlines on the in-world TV — SBI and India stories first, then
critical/high global alerts — each with source, severity colour and age, plus
live story counts and the branch's vault/NOW SERVING status. Tapping the screen
("another screen") opens the **full Sentinel app** in the console, with a button
to open it standalone. Offline or if the feed is unreachable, the TV falls back
to the schematic branch-security view. Eva's answers updated to match.


### 28 December 2026 (R145) — Sentinel moved beside the locker room

Per feedback, the SBI Sentinel screen moves from high over the entrance doors to the
back wall **beside the LOCKERS / VAULT door**, at the same height as the NOW SERVING
board — in the secure corner it monitors, and easy to read from the hall. The
entrance EXIT sign is restored to its original stem-hung position. The branch
information ticker that used the slot beside the vault door moves into the free wall
gap right of the NOW SERVING board (smaller, same content). Tap/console behaviour
and Eva's directions are unchanged apart from the new location.


### 28 December 2026 (R144) — SBI Sentinel security screen

A new live **SBI Sentinel** TV is mounted high on the entrance transom above the doors,
in the lobby security corner beside the guard's arch and the ceiling CCTV. The screen
shows a working security feed: four schematic camera tiles (entrance lobby, banking
hall, counters & vault corridor, first floor) with live markers for you (cyan ring),
Eva (white diamond) and everyone else in the branch, refreshed four times a second
from real positions. A status row tracks the branch live — fire panel, vault
locked/open, staff areas secured/open, NOW SERVING token — with a scrolling security
ticker and clock. Tapping the screen opens the **Sentinel console** with the same feed
larger and a plain-language summary; Eva knows about it too ("show me Sentinel"). The
EXIT sign now hangs stemless beneath the screen over the door header.

### 27 December 2026 (R143) — Start-card readability restored without the dark wash

R142's lightening went too far: over the bright photo the
busy detail (bridge cables, glitter water, road lines)
competed with the pale small lines and everything
flattened. The workaround restores contrast locally
instead of shading the whole screen: the card navy moves
to a mid-strength 0.74/0.82 alpha (still far lighter than
the original 0.88/0.93), backdrop blur doubles to 12px so
photo detail melts behind the glass, the gold border
strengthens, and the pale lines (sub-line, avatar-picker
heading, ready line, continue link, hint and error text)
gain targeted dark text-shadows — the same technique the
HUD hint pill already uses. The screen shade stays
removed; only the card's text neighbourhood darkens.

### 27 December 2026 (R142) — Brace-screen shade removed; start card lightened

The "Brace yourself" screen still carried the same kind of
full-screen dark veil removed from the start screen in
R136: a radial + linear gradient over its sunset photo
(darkening it up to 78%). That veil is gone — the photo
shows at full brightness behind the title, whose own
drop-shadow and the feature pills' dark backgrounds keep
everything readable. The start card is also lightened:
its navy gradient drops from 0.88/0.93 alpha to 0.62/0.72
with slightly brighter tones, so the sunset glows through
the frosted glass while the gold border, glow and text
hold their contrast.

### 27 December 2026 (R141) — Desktop controls resized and pulled inboard

Since R138 the joystick and Wave/Run/Jump/Tap cluster show
on desktop at phone sizes, hugging the corners. On desktop
only (the non-compact layout, never on phone portrait or
landscape): the stick grows 124px to 140px (knob 48px to
54px), the four walk buttons grow 50px to 56px with the
grid and the Tap-hidden slide offsets adjusted to match,
and both controls move inboard from 18px to 30px at their
side edges. The driving Horn/Brake pair, all phone sizes
and positions, and every other desktop layout are
unchanged.

### 27 December 2026 (R140) — Keyboard turning walks and curves like the map walk

R139 turned on the spot: A/D rotated the visitor without
moving. Map walk (Click & Go / autopilot) instead walks
forward continuously while its heading eases toward the
route at 3.2/s, and the follow camera swings behind. The
keyboard now matches that feel: the turn rate itself is
eased at the same 3.2/s constant AutoWalk uses, and
pressing A/D alone also walks forward into the curve —
no pivot, no strafe. W/A/S/D combinations curve the same
way. The only remaining difference from Click & Go is who
steers: the map walk picks the route and avoids obstacles,
the keys follow you. Cars, boats and the phone stick are
unchanged; releasing a turn key lets the heading settle
smoothly rather than stopping dead.

### 27 December 2026 (R139) — Desktop keyboard turning: camera follows behind

On desktop, A/D used to strafe sideways from a fixed camera
yaw, so keyboard-only walking left the camera standing
behind while the avatar walked away; the follow behaviour
only appeared on map walks (AutoWalk turns the yaw) and on
mobile (finger-drag look). On foot in Avatar/POV view, A/D
and the arrow keys now turn the visitor at 2.2 rad/s
(scaled by the look-speed setting) with the strafe removed,
so W walks where the camera faces and the third-person
camera settles behind again. Cars and boats still steer
with A/D, the phone stick is untouched, and a docked
screen still undocks on the first press. Two opening-flight
fixes ride along: a mouse click now ends the arrival
flight like a touch does, and the flight advances in real
elapsed time instead of capped simulation time, so a slow
laptop no longer stretches it into minutes.

### 27 December 2026 (R138) — Desktop gets the mobile control buttons

Desktop previously hid the joystick and the Wave / Run /
Jump / Tap cluster (touch-device gate), leaving only
keyboard shortcuts a first-time visitor cannot discover.
The same controls now render on desktop in the identical
layout — joystick bottom-left, action cluster bottom-right,
Horn/Brake while driving — driven by mouse (drag the pad,
click the buttons) while keyboard input keeps working
underneath. The WASD hint bar yields whenever the buttons
are on screen, and the hint pill becomes tappable with the
tap icon whenever they show.

### 27 December 2026 (R137) — Tap hint pill sits at the bottom, not centre screen

The "Fill in a slip" hint pill was lifted 164px off the
bottom on phones — on a landscape phone (~390px tall) that
put it dead-centre, covering the action. Landscape now
drops it to 12px, bottom-centre between the touch sticks
with the centre of the screen clear. Portrait drops to
150px, just above the joystick row (which tops out at
146px), still clear of the controls.

### 27 December 2026 (R136) — Darkness around start card removed

Following R135, the remaining darkening is gone too: the
card's drop shadow and the start screen's dark gradient veil
over the sunset photo are removed. The frosted card now sits
directly on the full-brightness photo, defined by its
border, gold glow and top highlight only.

### 27 December 2026 (R135) — Soft black banner behind start card removed

The start card's wide drop shadow (54px blur) read as a soft
black banner against the bright sunset photo — obvious in
landscape, hidden in portrait where the card fills the
width. The shadow is now a normal tight card shadow
(18px blur); the card's border and gold glow are unchanged.

### 27 December 2026 (R134) — Icon name is now "3D Branch"

Only the name shown below the app icon changed: the manifest
short_name is now "3D Branch", so the home-screen label
stays short and simple. The full app name remains "SBI
Metaverse Branch" in the tab title, loading and start
screens, in-app headers, VR label and share title — nothing
else was renamed.

### 27 December 2026 (R133) — Install help hidden inside wrapped Android apps

When this code is compiled into an installable app — PWA,
trusted web activity, or a WebView/Capacitor/Cordova shell —
the start screen no longer shows browser install instructions
("open the browser menu, tap Install app…"): inside an app
there is no browser menu, so the hint only confused. Detection
adds WebView user-agent and wrapper-bridge signals to the
existing standalone check. In a real browser tab the hints
behave exactly as before.

### 27 December 2026 (R132) — Interact button now same size as the others

The big 68px tap button is now 50px like Wave, Jump and Run,
so the corner cluster is an even 2×2 grid with a uniform 12px
gap between every pair of neighbours in both states — hiding
or showing Interact is just the slide, no column resizing.
(The Brake button stays big while driving.)

### 27 December 2026 (R131) — Voice-volume slider removed

The slider under Practice banking is gone at the visitor's
request: Android's built-in speech engine ignores per-line
volume (it honours pitch and speed only), so on phones the
slider could never do more than mute at zero. Voices use the
phone's normal levels again, under the Sound toggle as
before. The previously saved level is simply ignored now.

### 27 December 2026 (R130) — Corner cluster spacing made uniform

The cluster's gaps were uneven — a wide 30px beside Run
against 12px elsewhere, because Run sat flush-right in the
tap button's wide column — which looked distorted. Now every
neighbour pair has the same 12px gap in both states: the
right column animates 68px → 50px when Interact hides, Run
aligns to the tap button's left edge instead of centred over
it, and Wave's glide matches. The cluster is 130px wide with
Interact showing, 112px without, anchored flush in the corner.

### 27 December 2026 (R129) — Wave joins Run in the corner when Interact hides

With Interact gone, the three remaining buttons used to sit
diagonally (Wave top-left, Jump+Run bottom). Now they nestle
into the corner together: Wave slides over to sit directly
above Run — both flush to the right edge — with Jump at the
bottom-left. Everything glides smoothly (200ms transforms)
when Interact comes and goes; the layout while Interact is
showing is unchanged.

### 27 December 2026 (R128) — Voice slider slimmed; zero means silent

The Voice volume bar under Practice banking is now a slim
pill with a YouTube-style speaker button: tap it to mute all
voices, tap again to restore your level. At zero, Eva, staff
and announcements fall completely silent (captions carry on,
like a muted video) — implemented by not speaking at all,
because Android's built-in speech engine ignores per-line
volume (it honours pitch and speed, which is why those always
worked). Between zero and full, loudness follows the slider
on devices whose engine honours volume.

### 27 December 2026 (R127) — Run takes Interact's place when it's hidden

R126 faded the Interact button out but left its space
reserved, so Run floated above an empty gap. Now the space
collapses together with the fade: Run slides down into
Interact's spot while Interact melts away, and slides back
up when Interact returns. No dead gap in either state.

### 27 December 2026 (R126) — Interact button only when tapping really works

R125 keyed the button to the hint text, but hint text also
appears for pure place-info spots — the facade, the ramp,
street signs — where tapping does nothing direct, so on the
street the button still showed. Visibility now mirrors the
tap action itself: the button and its naming pill (together)
appear only when pressing Interact would really act — talk
to someone, sit or stand, open a door, use a thing, the
ATM/token/CDM/kiosk/lift spots, the help screen, or a
car/boat within reach. Info-only spots still open their
panel when tapped directly on screen; they just no longer
summon the button.

### 27 December 2026 (R125) — Interact button shows only when usable

The big hand button no longer sits on screen permanently: it
fades and scales in only while something is in reach to
interact with (the same moments the hint pill names it), or
while the "Sit on this chair?" prompt is up, and fades away
otherwise. Nothing else changes — tapping the thing itself
and the Enter key work exactly as before.

### 27 December 2026 (R124) — Place tags and Eva's bubble now off by default

The two help toggles in the top bar — floating place name
tags (pin) and the words floating above Eva (eye) — start
OFF now, for new and existing visitors alike: a one-time
switch turns off values saved under the old defaults, while
your other accessibility choices are untouched. Tap either
button any time to bring its aid back; the choice is
remembered as before. The big hand button is Interact: it
lights up when something is in reach — a staff member, a
counter, the ATM, a chair — and tapping it uses that thing
(the same as tapping the thing itself, or pressing Enter).

### 27 December 2026 (R123) — Voice-volume slider back, under Practice banking (volume only)

The slider idea survives the R121 revert, minus the clips: a
"Voice volume" control now sits just below the Practice
banking button in the menu, driving the phone's own voices
directly — Eva, staff and the loudspeaker announcements all
follow it. It changes loudness only; every voice keeps its
natural pitch (the R120 settings are untouched). The control
is styled as a proper slider with a live percentage readout,
and the chosen level is remembered between visits.

### 27 December 2026 (R122) — Pre-recorded voices reverted; back to phone voices

At the requester's call, R121 is undone: the 220 recorded
clips and the voice-volume slider are removed, and every
character speaks with the phone's own voice again, exactly as
in R120. The clip playback wiring is gone from the build too;
reverting this release would bring R121 back whole.

### 27 December 2026 (R120) — Voices back to normal pitch

Eva's welcome and the loudspeaker announcements return to a
natural pitch of 1.0 (the device default), undoing the deep
0.3 / 0.4 settings from R117, which could sound rough on some
phone voices. The lowered pitch floor and the deep fallback
overrides are removed too; every other voice is unchanged.

### 27 December 2026 (R119) — Fixed walking shake under upstairs desks

Walking on the ground floor could tremble and jam in place, and
some staff shook where they stood: the R115 "slide out of the
desk" step never checked which floor a desk is on, so a
first-floor desk kept pushing people walking underneath it, every
frame. The push now applies only to furniture at the body's own
level. Desks still can't be stood on, and ground-floor walking
under upstairs desks is smooth again — verified before/after
with a physics probe (standing, walking and jumping under an
upstairs desk).

### 27 December 2026 (R118) — Strap sample B chosen: straight, pulled in to the chest

You picked B from the four rendered samples: straight strap
runs with both ends joined at one point in the crimp, pulled in
close to the chest so it lies flat when seated or leaning. B is
now the only strap geometry — the sample variants are removed.
Verified on standing and seated staff.

### 27 December 2026 (R117) — Eva and announcements pitched right down (0.3 / 0.4)

At the visitor's request Eva's welcome voice is now 0.30 and the
loudspeaker announcements 0.40 on the device pitch scale — on
every phone, matched or fallback voice. The pitch floor that
previously kept every voice at 0.78 and above is lowered so
these settings really land; all other voices are unchanged.

### 27 December 2026 (R116) — Strap back to straight (fold removed); Eva's voice lowered again

On close-up retest the R115 mid-chest bow read as a crease/fold,
so the strap returns to the old straight hang — but keeps the
R115 improvement that both ends meet at one point inside the
crimp. The card still leans back on the chest. Eva's welcome
voice is pitched lower again (about 15–18% down from R115),
including the fallback used on phones without a female voice.

### 27 December 2026 (R115) — Strap joined at one point and draped; no standing on desks; lecture stays in its hall; Eva's voice lowered

Four fixes from close-up testing. The lanyard strap now hangs
loosely on the chest with a natural mid-chest bend, and both ends
meet at ONE point inside the metal crimp, the way a real strap
loops through it — no longer two separate ends or a straight
stick. Staff tables, desks and counters can no longer be jumped
or stepped onto by anyone: they block like walls, and anyone who
drops over one slides out to the nearest edge instead of ending
up standing inside the furniture. Sanjay's conference-hall lesson
is now heard only inside the hall itself — stepping out through
the door silences it at once instead of carrying across the
corridor. And Eva's welcome voice is pitched lower (the forced
high-pitch fallback on phones without a female voice is softened
too).

### 27 December 2026 (R114) — Identity cards leaned on the chest, own-face photos, sample-true strap

Against close-up samples of the real lanyard and holder: the strap
drop is lengthened again and the card now leans back onto the
chest (bottom resting, top held by the strap) instead of hanging
in the air. The strap print is rebuilt from the samples — big SBI
roundel, vertical slogan text, diagonal magenta block — with the
metal crimp and ring at the holder's slot, and the holder is
chunkier. Each wearer's card photograph is now their own face
(portraits rendered from the five staff models).

The strap ships in the sample-faithful print; two plainer alternates
are kept switchable and were rendered for review.

Verified: typecheck clean; rendered headlessly with the game's own
staff avatars in all three strap variants (standing man and woman,
seated at a desk) — card clear of the chest curve, own-face photos
on the cards, text legible.

### 27 December 2026 (R113) — Identity cards: longer hang, truer card face

The lanyard drop is lengthened so the card rests at mid-chest
instead of high on the chest, and the card face is redrawn closer
to the real SBI card: a proper oval portrait (hair, face, shirt —
tone varies by wearer), and the navy band now carries the name in
English and Hindi with the designation in Hindi and English, as on
the worn card.

Verified: typecheck clean; re-rendered with the game's staff
avatars (standing and seated) — longer hang clears the chest
curve, straps and ring unchanged, text legible up close.

### 27 December 2026 (R112) — Staff wear their SBI identity cards

Every banker in the branch now wears the identity card from the
real thing: a blue printed SBI lanyard looped over the neck, a metal
ring, and the card in its blue holder on the chest — SBI logo,
photograph, and the wearer's own name and designation in English
and Hindi (Cashier, Branch Manager, Assistant Manager (Digital),
and so on by their desk). Cards are issued only to staff: customers,
visitors and the security guards never wear one.

The card is hung from the wearer's chest bone, placed from where
their spine, neck and clavicles actually are, so it rides every
lean, breath and step; a neck pivot lets it swing gently as they
move. Names come from the staff book, with a spare list for the
cash-office, credit and operations posts, and no two colleagues
share a card name.

Verified: typecheck clean; rendered headlessly with the game's own
avatars (standing man, standing woman, seated at a desk) and
checked card position, strap fall and text legibility from the
front and close up.

### 27 December 2026 (R111) — Boats: no more crossing hulls, sinking, or stranding

Both boats moor alongside the jetty now, one each side with bows to
the sea, a short step from the deck edge — boarding no longer means
finding the pier-head corners. Steering uses exact hull-rectangle
collision against the other boat and the jetty: a hull stops at its
neighbour (moving away is always allowed, reversing out of a kiss
works), so boats can no longer enter or cross each other. Leaving a
boat anywhere returns it to its mooring and steps the skipper off
beside it at the jetty, so a boat can never be stranded at sea.

Waterlines are set in metres above each keel (measured from the
models), not as a share of total height — the catamaran's old share
counted its 11 m mast and drowned both hulls. The white catamaran's
skipper now stands at the aft cockpit bench (measured deck height);
the red closed-canopy racer's skipper sits inside it, hidden, rather
than perched on its rear deck. The catamaran's beam is corrected to
its true 7.3 m so its hull clears the jetty at the mooring.

Verified: both models measured and rendered headlessly to set
drafts and helm heights; a simulation probe of the sailing code
passed 15/15 (mooring gaps, head-on and angled approaches stop at
the other hull, reverse-out works, rotating at the mooring never
sweeps into the jetty); typecheck and build clean.

### 27 December 2026 (R110) — Real-car wheels roll and steer

When a luxury GLB swapped in, the plain built car's wheel pivots were
deleted with it and the model's own wheels (static meshes) were never
given pivots, so the wheels of every real supercar stayed perfectly
still while driving. Street and traffic cars already rolled their
wheels; now the GLB wheels do too.

`loadRealCar` measures them from the model itself: wheel/tyre/rim
meshes (detected by mesh name or tyre/rubber/rim material names) are
split by hub quadrant — or moved whole when a mesh is already a single
wheel — and attached under a spin pivot at each hub, fronts nested in
a steer pivot. The result is stored in the same `userData.wheels`
shape the built cars use, so App's existing distance-based spin
(`angle += speed*dt/r`) and front-wheel steering animate them with
the correct rate for the car's measured tyre radius. Cars whose
wheels do not cleanly resolve to four hubs keep their static wheels
untouched.

Verified: typecheck and build clean; wheel-detection code confirmed
in the built bundle.

### 27 December 2026 (R109) — Graphics card reverted; landscape chip kept

At the visitor's request, the graphics-switching card goes back to
exactly how it was before R106: one static "Applying graphics…"
pill, shown only for the first three deliberate switches per
session, then the direct path. Removed: the cycling/phase stage
lines (R106/R107), the 1.4 s minimum card hold (R107), the
every-switch card (R108), and the page self-reload on service-
worker takeover (R108). The tier-switch code region is restored
verbatim from R105.

Kept, unchanged: the landscape-phone driving fix — speed chip
docked bottom-right above the horn/wave buttons, tap to expand,
session-remembered — and the R106 menu order.

Verified: typecheck and build clean; bundle confirmed free of
stage lines and the reload hook, with the original pill and the
right-dock chip rule present.

### 27 December 2026 (R108) — Updates reach an open page; graphics card on every switch

R107 was verified live (commit 83893eb, green Pages run, live
service-worker and footer checked) yet a device test showed no
change — an already-open page keeps running the old code until it
reloads, and that session had also used up the graphics card's
first-three-switches allowance. Both failure modes removed:

- **Self-reload on update:** when a new service worker takes over
  (it already activates immediately), the open page reloads once
  (`controllerchange`), so a fresh deploy is what gets tested.
  First-ever installs are untouched.
- **Applying-graphics card on every deliberate switch:** the
  first-three-per-session limit is gone; phase lines plus the
  1.4 s minimum display now accompany each manual quality change.
  Automatic tier steps remain silent.

Verified: typecheck and build clean; reload hook, unconditional
card and chip dock confirmed in the bundle.

### 27 December 2026 (R107) — Graphics stages actually seen; speed chip docked right

Device feedback on R106: the stage messages never visibly cycled
(a warm compile finishes inside one 550 ms tick), and the collapsed
speed chip still sat bottom-centre. Fixes:

- **Applying-graphics pill is phase-driven:** the lines now advance
  at the real steps (snapshot → Adjusting resolution → Working on
  textures → Rebuilding shadows → compile → Almost done) with a
  400 ms ticker between phases, and the card is held to a 1.4 s
  minimum (loop already released, world live behind the glass) so
  the stages are seen even when the compile is instant. The card
  still shows only for the first three switches per session.
- **Speed chip moved to the right side:** bottom-right above the
  horn/wave buttons (left side is joystick + minimap; the right
  thumb is the tapping thumb). Centre of the road is clear in
  landscape until the bar is expanded.

Verified: typecheck and build clean; stage lines, minimum-hold and
chip dock rule confirmed in the bundle. Device check: first
graphics switch after reload; chip position while driving.

### 27 December 2026 (R106) — Menu order, talking graphics card, landscape speed chip

Three device-reported UI fixes:

- **Menu order:** Graphics quality → View mode → Time of day →
  Practice banking. Day/Evening/Night used to sit below the rows
  (scroll every time); Practice banking's hero button moves to
  fourth, still above the profile rows.
- **Vehicle bar in landscape phones starts collapsed** (the chosen
  option of four): a small speed chip (wheel icon · speed · expand)
  instead of the full-width bar. Tap it for the full bar (car name,
  details, Get out, hide chevron); the choice is remembered for the
  session. Portrait and wider screens are unchanged.
- **Graphics switching talks:** the frosted "Applying graphics…"
  pill now cycles stage lines every 550 ms — Adjusting resolution,
  Working on textures, Rebuilding shadows, Refining details,
  Polishing glass and reflections, Almost done — and holds the last
  line until the compile finishes. Timer is cleared with the card.

Verified: typecheck and build clean; menu order, chip CSS/rotation
and stage lines confirmed present in the bundle. Visual check on
device (menu scroll position, landscape chip, a graphics switch).

### 27 December 2026 (R105) — Measured seats: head under the roof, shoes behind the sill, hands on the model's own wheel

Device screenshots after R104: the Revuelto driver's head poked
through the roof, and the Urus driver's shoes rested on the ground
under the sill. R104's uniform +0.22m raise fixed the Urus leg but
broke low-car head clearance. Seating is now per-model, measured
from the Draco-decoded GLB vertices in normalised space (roof,
cushion, steering wheel) — `seatDrop` is replaced by a measured
`seatY` (avatar origin height) plus pelvis offset `seatZ` and the
model's own wheel centre/radius as the grip anchor:

- Supercars sink until the head (origin +1.40m) clears the measured
  roof inner; the Urus rises to +0.14m so the shoes sit behind its
  sill (measured 0.23m) instead of on the pavement.
- Hands now grip each model's own steering wheel (measured centre
  and radius), with the pelvis placed so the wheel is within arm
  reach — the IK clamps, so targets had to be reachable, not hoped.
- Street cars derive `seatY` from their model roof height at load
  and their built wheel rises/falls with the driver's shoulders.

Verified: per-car numeric checks (head clearance ≥2cm, reach
≤0.60m, Urus shoe above sill) from measured roofs/cushions;
typecheck and build clean. Visual confirmation needs the device
(Revuelto + Urus in Avatar and POV views).

### 26 December 2026 (R104) — Cars sit on their tyres; driver sits properly

From a device screenshot: the Urus floated, the seated driver's leg
hung through the sill to the ground, and the hands reached up at
the windshield. Two measured root causes:

- **Floating luxury cars:** `loadRealCar` grounded each model by its
  whole bounding box, but several models carry an underbody tray
  below the tyres (measured from the GLB files: Artura/Elva ~10cm,
  Urus ~5cm, SF90 ~3cm). Models are now grounded on their wheel
  meshes' lowest point. (Street cars measured already grounded on
  their tyres — unchanged.)
- **Driver buried in the seat:** `ride()` placed the avatar origin
  0.2m below ground level. The sit clip (measured: toes at origin,
  pelvis +0.59m, head +1.26m) therefore put the toes under the car
  and the pelvis at 0.39m, with shoulders ~0.2m below the wheel —
  legs through the sill, hands up at the glass. The origin now sits
  at the footwell floor (+0.02m, as on a branch chair): toes inside
  the bodywork, pelvis on the seat, shoulders level with the wheel.
  Low-supercar seatDrop behaviour is unchanged.

Verified: sit-clip bone heights measured from the animation file;
`ride()` probe (offsets, eye, drop) passes; typecheck and build
clean. Visual confirmation needs the device (parking rows + one
drive in Avatar and POV views).

### 26 December 2026 (R103) — Safer car push and unstick

External Claude safety follow-up to R100, audited and applied with
two small additions of ours (throttled fallback search in `shove`;
people check in the rotate-in-place fallback). Real faults in the
R100 mechanisms, fixed:

- **Hop-through-wall:** the unstick hop previously only checked the
  destination pose, so it could jump a thin wall. Hops now search
  poses whose whole travelled path (sampled every 0.2m) stays clear
  — the car may leave whatever it is wedged in, but never passes
  through anything else. Distances also capped at 2.4m.
- **Pushing into a person:** `shove` now takes the people list and
  refuses any slide (or hop destination) whose footprint would
  cover a person; wedged cars use the same path-checked search.
- **Standing on air:** `supportHeight` used the axis-aligned box,
  so the empty corners beside an angled car counted as its roof.
  Footprint distance is now shared (`distSq`) between
  `overlapsAt` and `supportHeight`, so support matches the turned
  rectangle everywhere.
- **Stale shapes:** dragging/rotating an uploaded model recomputes
  its box but kept the old turned footprint; `syncCollider` now
  deletes it.

Verified headlessly (15/15): no phantom support beside an angled
car, pole stop flush with free reverse and no hop, wedged escape
still works, a pocket test confirms hops never cross walls, a
pushed car stops short of a person and slides on without one, and
a wedged parked car hops clear when pushed. (The probe also caught
a sentinel bug in our throttle addition — fixed before shipping.)

### 26 December 2026 (R102) — Open room gaps closed

External Claude follow-up patch, applied after audit (one addition
of ours, marked below). Four fixes to the R101 open room:

- **Less wasted data:** pose updates are now sent only to the peers
  actually shown (targeted by body id), not broadcast to everyone
  connected — over-limit visitors waiting in the room cost nothing.
  Promotion still works: when a shown peer leaves, the freed place
  sends the newcomer our position at once.
- **Freed places:** when someone leaves, a visitor who connected
  while the room was full is let in immediately (their earlier
  hello went past while waiting; in open rooms they are named
  "Visitor" at promotion so they never show as "…" — ours).
  Departed peers also leave the seen-peers set, so lobby fullness
  counts only people actually there.
- **All rooms full:** after Lobby 5 the visitor leaves the queue
  and gets a clear toast ("All open rooms are full…") instead of
  sitting invisible in a full lobby.
- **Safer switching:** leaving or starting another visit while a
  lobby is still being picked can no longer disturb the new visit
  (the settle loop checks the room is still the one it picked).

Joining stays tap-only (IP exposure). Verified: typecheck clean,
production build checked. Real phone-to-phone behaviour remains
device testing (Claude's simulated visitors split 6/2 as designed);
20-30-person rooms and TURN remain the server stage.

### 26 December 2026 (R101) — Open room for visitors without a code

Visit-together efficiency audit (external Claude analysis, verified
against the code): Trystero mesh, pose updates at most 10/s and only
on change, 5-friend cap — efficient for small groups; full mesh and
per-phone caps are what would break at scale, and no TURN relay is
configured. Stage 1 built here (the forwarded patch file itself did
not arrive): a **Join the open room** button adds deterministic
lobbies OPEN1..OPEN5 (~30 people in all). Joining waits a few
seconds while peers arrive; seeing more than 5 others means the
lobby is full (7+ people) and the visitor moves to the next one.
The 6-person cap is unchanged, so phones do no extra work in steady
state; private code visits behave exactly as before.

Open-lobby safety: no typed chat (send and receive are off, waves
still work) and no typed names (everyone shows as "Visitor", names
are forced on send and on receive). Joining is tap-only, never
automatic, because WebRTC peers can learn each other's IP address —
the panel says so before joining. Known limits, unchanged: the cap
is still judged by each phone, so simultaneous joins can sort
unevenly, and peer-to-peer connections can still fail on some
mobile/office networks without a TURN relay. Rooms of 20-30 with
server-enforced limits remain a Stage 2 (small WebSocket server).

Verified: typecheck clean, production build checked, protocol
probe (open codes are never valid private codes; private codes and
invite links round-trip as before). Real phone-to-phone connection
was not testable here — needs devices on Wi-Fi and mobile data.

### 26 December 2026 (R100) — Cars can be touched, pushed, and unjammed

External Claude patch, audited hunk-by-hunk and extended where the
audit found gaps. The root cause of cars "touching at a distance":
every car collision box was axis-aligned, so an angled car blocked
the empty triangles at its corners — the visitor on foot, other
cars, and the driven car all stopped up to a metre short of the
visible bodywork. Cars now carry a turned footprint (OBB) set by
`boxOf` — and, added here, by `Traffic.place` for moving traffic,
which Claude's patch missed — and `overlapsAt` measures the true
point-to-rectangle distance, so contact happens at the real flank
and bumpers. The get-in prompt (already rectangle-based) now also
triggers, since the feet can finally reach the car.

Two escapes, per the request to unstick somehow:
- Driven car jammed (pedal held, no movement for a second, and no
  way back either) hops to the nearest clear spot, preferring away
  from the driven direction, with a turn-on-the-spot fallback.
  The no-way-back condition is ours: an ordinary pole touch or a
  traffic queue still reverses out normally and never hops.
- On foot, leaning into a parked car and pressing for ~0.6s pushes
  it: it slides away and stops at walls and the shore edge.

Autopilot also narrows its "vehicle ahead" corridor from 2.6m to
2.25m on each side, so a car beside it is less often read as one
in front. Verified with a headless physics probe (18/18): angled
corner phantoms gone, flank/nose touch distances exact, driven
car stops flush at a pole (0.00m gap) yet reverses freely, a
car wedged between pole and wall hops clear within seconds, and
a pushed parked car slides then stops dead at a wall.

### 26 December 2026 (R99) — The real map-tap bug: SVG taps read as "outside"

Found with thanks to an external Claude audit, verified against the
code here before applying. Since R46, the tap-outside-to-close-sheets
guard asked whether an event target was an `HTMLElement`. The branch
and city maps are inline SVG inside a `.desk` sheet, and SVG shapes
(`<path>`, `<circle>`, the `<svg>` itself) are `Element`s but not
`HTMLElement`s — so every tap on the map drawing was judged *outside*
the sheet. On phones (where that guard watches every sheet) the
capture-phase `pointerup` handler closed the map and stopped the
event, so the map's own tap handler never ran and no walk ever
started: exactly the reported "menu closes, nothing happens".
Desktop was unaffected, which is why it passed unnoticed. The fix is
one word: test for `Element` instead, whose `closest()` climbs from
SVG shapes to the sheet just the same (verified in Chromium:
SVG path/circle now read inside=true). This also repairs the same
fault for any SVG icon taps inside sheets. R97/R98's walk-start
protections stay in place as belt and braces.

Typecheck clean; production build verified.

### 26 December 2026 (R98) — Map walks can no longer be cancelled by a stuck control

Follow-up to R97: on some devices, tapping a place on the map still
closed the sheet with no walk following. The trip was being cancelled
a frame after it started because *some* manual input was already held
at that instant — a second thumb resting on the joystick while the
other hand tapped the map, or a jump/brake key left pressed when its
button unmounted mid-hold (drive state flipping swaps the action
buttons). The walk loop now latches input that was already held when
the trip began and ignores it until it has been released once, so a
walk always gets its chance; fresh input after that still takes
control back at once, as before. Touch buttons also release their
action if they unmount while held.

Two smaller walk-start fixes found while simulating: starting a walk
while seated now plans the route from the floor in front of the chair
instead of from inside the furniture (seated starts could fail), and
the locked-door check now tests whether the route actually crosses a
locked doorway instead of merely passing near the door's centre
(lawful routes along a wall could be refused).

Verified headlessly against the built world with the live crowd:
seated lounge-to-teller walks arrive, locked interiors (vault,
manager cabin) are still refused, their stands outside still accept,
and all ordinary map walks arrive as before. Typecheck clean;
production build verified.

### 26 December 2026 (R97) — Branch people talk again; map walks land

Two field reports fixed together.

**People not talking.** Tapping a counter clerk did nothing: the
invisible hotspot proxy cylinder standing in front of every desk
capped the tap's person-pick before it could reach the clerk, and the
teller counters' laminated glass counted as a wall for the aim check.
Hotspot proxies are now ignored when picking a person (they are aim
helpers, not occluders; doors still block), and the person/guide aim
sees through glass-labelled counter screens — chairs keep the plain
check, so nobody is offered a teller's seat through the glass. The
hint pill says "Talk to ..." at desks again. Locked cabins (manager,
relationship managers, cash office) still use the place panel.

**Map walks not landing.** Planning and walking themselves were
verified sound; the walks were being cancelled a frame after they
started. On a portrait phone, opening any sheet hides the joystick
and action buttons — and if a thumb was resting on the pad at that
moment, the pad unmounted with its lever (or the jump/brake key)
still on, so the walk loop read the visitor's hand as forever
pressing and stopped every map/GPS walk instantly. Hiding the sticks
now releases the lever and the Space key, and a brushed pad (under
about 12%) no longer counts as taking the controls.

Also: a resumed visit unlocks sound on pointerdown (capture) instead
of pointerup, so the first person tapped in a resumed visit is
actually heard instead of silently skipped while sound was still off.

Verified headlessly against the built world: every place's route
plans and walks to arrival (doors and lift rides included), and all
five tellers now pass the through-glass aim check. Typecheck clean;
production build verified.

### 26 December 2026 (R96) — Moon back to the start, as it was

Owner verdict: every moon attempt (R92 procedural maria, R94 real
photograph, R95 brighter) was worse than the original. The night
disc is reverted exactly to its pre-R92 form — the plain uniform
disc with its additive glow — and all attempt machinery is removed:
the moon photo file, its texture/uniforms, the procedural maria,
limb shading and halo changes. Nothing else is touched.
Typecheck clean; production build verified.

### 26 December 2026 (R95) — Brighter full moon

Owner feedback: the R94 photograph read dim. The night disc's
exposure is raised (photo multiplier 1.18 -> 1.55) and the limb
falloff softened, so the whole face reads as a bright full moon
while the maria keep their contrast; the halo is slightly stronger.
Typecheck clean; production build verified.

### 26 December 2026 (R94) — A real moon photograph replaces the painted one

Owner verdict on R92: the procedural maria looked fake, and the
plain disc before it was better. The night disc now samples a real
photograph — NASA/JPL PIA00405, Galileo's full-moon disc (public
domain), cropped to the disc and gently desaturated from its
enhanced false colour so it reads as the silver moon everyone
knows. The shader keeps only the night tint, a whisper of limb
falloff and the soft halo; until the photo finishes loading (on
first ever visit only), a plain limb-shaded disc stands in. The
procedural maria/grain/Tycho fakes are gone. The new art file
changes the asset hash once, so models refresh into the new cache
on the first open after updating. Typecheck clean; build verified.

### 26 December 2026 (R93) — Applying graphics floats on frosted glass, not black

Owner feedback: during a first graphics switch the whole screen
went black, which feels wrong. The pause now looks like frosted
glass over the actual world: one frame is presented and captured
(scaled down, same task before the resize clears the canvas), shown
softly blurred behind a navy tint, with the glass pill centred —
the same glass language as the driving bar. The overlay is
pointer-transparent and lifts the moment the sliced compile and
presenting frame are done. Still only on the first three switches
of a session; later switches remain direct with no overlay.
Typecheck clean; production build verified.

### 26 December 2026 (R92) — The moon gets its face back

Owner feedback: at night the moon was a flat white ball (a uniform
disc colour, blown out by an additive term). The sky shader now
builds a lunar surface on the night disc: the familiar maria —
Imbrium and Oceanus Procellarum to the left, Serenitatis and
Tranquillitatis right of centre, little Crisium at the right limb,
a bright Tycho splash below — plus fine crater grain, limb
darkening so it reads as a sphere, a faint warm limb tint and a
soft cool halo. The day/sunset sun disc is unchanged, and in rain
the moon stays hidden as before. Typecheck clean; production build
verified.

### 26 December 2026 (R91) — "Brace yourself" separates from the sunset

Owner screenshot: the gold brace title melted into the pale peach
sunset backdrop (warm-on-warm, almost no value contrast). Colour-
theory fix, no panels or outlines added: a soft deep-navy radial
vignette now darkens the backdrop behind the card centre while the
sunset remains visible at the edges; the title gradient is deepened
toward amber/bronze with a glyph drop shadow; the subtitle is solid
white, semibold, with a firmer navy shadow; feature cards get a
deeper navy fill and soft shadow to match. Placement, timing and
content unchanged. Typecheck clean; CSS-only tweak.

### 26 December 2026 (R90) — Cached models are no longer re-fetched on every visit

Repeat-open wait audited (Claude's fix-repeat-caching, taken
selectively). The cache itself already worked — almost nothing
downloads on a second open; most of the repeat wait is the phone
reprocessing (model unpacking, texture shrinking/uploading, world
build, shader compiles), so no large speed-up is claimed. What
changed: listed assets (the model/audio/font/art/draco files whose
contents are hashed into ASSET_VERSION at build time) are now
served from the device cache and never revalidated — previously
the worker re-downloaded ~35 MB in the background on every visit,
competing with the boot for network and battery. Cache misses now
fetch with no-cache so a fresh asset cache is not filled from the
short HTTP cache. The audit also found the asset hash still hashed
the worker template (pre-R55 leftover, contradicting its comment):
removed, so future worker/code-only releases keep the asset cache.
This release's asset-cache key changes once (worker change + hash
fix), so models refresh into the new cache on the first open after
updating; later opens do not re-fetch them. A genuinely faster
repeat open needs build-time prepared textures/geometry — a
separate, carefully tested change, deliberately not rushed.
Typecheck clean; production build verified.

### 26 December 2026 (R89) — Applying-graphics card only for the first three switches

Owner refinement of R88: once a tier's shaders are built, later
switches render almost instantly, so repeatedly showing the card
(over the dark, just-resized canvas) is needless friction. The
small "Applying graphics..." card and the sliced compile now run
only on the first three actual tier switches of a session
(tapping the already-active tier never counts). From the fourth
switch on, graphics switching is back to the original direct path
— apply the tier and present one frame, no card, no held loop.
Typecheck clean; production build verified.

### 26 December 2026 (R88) — First graphics switch compiles in slices; quiet phones idle at 30 fps

Claude's fix-switch-and-heat patch, audited hunk by hunk and taken
selectively. First switch: instead of the patch's full-screen veil +
one synchronous compileAsync lump (compileAsync still runs compile()
synchronously in three 0.170 — the lump rejected in R82), the tier
is applied and its shader variants are built with the entry warm-
up's sliced compiler (10 materials at a time, yielding between
batches) behind a small centred "Applying graphics..." card, then
the frame is presented; real-scene variants the slices cannot reach
compile in that presenting frame — a subset, not a stall. Tapping
the already-active tier is now a no-op. Heat: after 5 seconds
without touch/key input, phones draw at ~30 fps instead of the R83
~60 fps limit; any input restores full rate next frame (VR never
idles). Claude's optional global blur-kill was declined — it would
strip the glass look — but the scoped version is in: large menu
panels (~97% opaque, blur invisible) drop backdrop blur on coarse
pointers only; small glass controls keep their 5px blur. Typecheck
clean; production build verified (external QA bundles absent this
session).

### 26 December 2026 (R87) — Suggestion pill and lit tap button go glass too

The centred hint pill (“Wheelchair Accessible Ramp”, “Say hello”, …)
and the lit tap button were the last two solid blockers in the
full-screen view: the pill is now almost-clear glass (same wash,
sheen, edge light and 5px blur as the driving bar, placement and
size unchanged), and a lit play button (tap ready, run on) is a
translucent glassy blue instead of solid — still unmistakable,
still with its glow. Top menu bars keep their solid blue lit state.
Reduced-transparency preferences restore solid fills. Typecheck
clean; CSS-only tweak.

### 26 December 2026 (R86) — Play controls go almost-clear glass too

The joystick dial and the on-screen action buttons (wave, run, jump,
tap, horn, brake) now share the driving pill's almost-transparent
glass: light navy wash, 5px backdrop blur, gloss sheen and bright
edge light. The joystick knob and direction ticks stay solid, icons
and shadows are unchanged, and a lit button (run on, tap ready)
keeps its solid blue so the state still pops. Menu bars (top pill,
view bar, panels) are untouched and keep their solid glass. Reduced-
transparency preferences restore solid fills. Typecheck clean;
CSS-only tweak.

### 26 December 2026 (R85) — Driving bar: almost-clear glass, a hint of blur

Owner feedback on R84: the frosting was too much. The driving pill
is now almost transparent — the navy wash drops to roughly a fifth
opacity and the backdrop blur to a light 5px — while the gloss sheen,
edge light, soft shadow, text shadow and the Get out button's blue
stay exactly as they were, so name, speed and buttons read just as
clearly as before. Typecheck clean; CSS-only tweak.

### 26 December 2026 (R84) — Driving bar goes glassmorphic

The driving pill (car name | speed | details | Get out) keeps its
exact placement, size and handlers, but its nearly opaque navy fill
is now true glass: a translucent navy wash with a diagonal gloss
sheen, bright edge light, soft shadow and stronger backdrop blur/
saturation, so road and sky show through and the bar recedes —
while the tint, text shadow and a glassier blue Get out button keep
everything legible and tappable. Users preferring reduced
transparency get the solid fill back. Typecheck clean; CSS-only
restyle (the external QA bundles were not present in this session).

### 26 December 2026 (R83) — Phones draw toward 60 fps (heat)

On high-refresh phone screens the loop presented at the panel rate
(90–144 Hz), doing that many full scene frames a second for little
visible gain and a lot of heat. On LEAN devices only (never in VR),
the loop now measures the refresh interval and draws every Nth
refresh toward 60/s — a 144 Hz screen draws 72/s (half the frame
work), 120 Hz draws 60/s, 60 Hz is unchanged. No tier or resolution
wandering returns: the tier stays fixed as chosen, and fps is
measured only for the settings readout. QA (r27, drive, autopilot)
passes.

### 26 December 2026 (R82) — Behind-brace sweep draws the whole scene once

Audit of an external freeze patch, applied selectively. Taken: the
viewpoint sweep now renders uncullled and unhidden (lights excluded:
their count is part of every shader), restored exactly afterwards, and
requests a shadow render per pass — so off-screen/hidden objects'
variants (skinned people, instanced trees, parked cars) compile behind
the brace instead of on first sight during play. Already equivalent
here: shader-error checks off in production (R81), transmissive glass
defused (R81, look validated on device — the patch's extra
depthWrite/shadow tweaks left out). Not taken: replacing the sliced,
deadline-bounded plane compiles with one synchronous compileAsync
lump at entry (that lump is what overran weak devices before), and
moving the sweep to the loading card (the boot warm-up already
compiles the real scene there; the brace sweep reaches the same
variants before play without lengthening the card wait). QA (r27,
drive, autopilot) passes.

### 26 December 2026 (R81) — Luxury glass got cheaper; shader checks off in production; real-scene warm-up behind the brace

Headless profiling (software graphics, so timings exaggerate) pointed
at the same wall from a new angle: six of the seven luxury models
author their glass with transmission, which makes Three.js render the
whole scene again into a transmission target whenever glass is on
screen — its compiles dominated the post-Enter stall, and it taxes
every frame near the cars on a phone. The luxury loader now defuses
transmissive glass to plain transparency (opacity 0.35) before first
render. Shader-error readbacks are disabled in production builds
(they stall compiles on some mobile drivers). And the entry warm-up
now compiles the real scene once behind the brace when the boot
warm-up was skipped via the failsafe, so skinned/instanced/
vertex-colour variants are built there instead of on first sight
during play; the sliced plane compiles and viewpoint sweep remain.
(Splitting buildWorld was left alone: it runs behind the opening
card, and unpicking the one-pass builder risks the scene for a
boot-time gain only.) QA (r27, drive, autopilot) passes.

### 26 December 2026 (R80) — Brace tips on their 2s/4s timing; Eva's chair locked; hint clears the view bar

Three field reports: the brace now runs one tip for 2 seconds, then
two tips for 4 seconds (the previous tip removed), then the automatic
cinematic drop — a 6-second brace in place of the old 4s/3s (7s).
Eva's desk chair is now locked for everyone, visitor included,
whether Eva is sitting there or away from the desk: the seat is
flagged at world build and the one seat-claim gate refuses it (aim,
confirm, restore and prompt expiry all route through that gate), and
NPC seat picks filter it out too. On desktop layouts the centred hint
pill (“Say hello” and friends) no longer sits on top of the
bottom-centre view-mode bar: with either centred bar on screen the
hint lifts above it. QA (r27, drive, autopilot) passes.

### 26 December 2026 (R79) — Tier switches present a frame instead of flashing black

Audit against external freeze advice: this app already keeps one
renderer for the whole visit (no canvas remount on quality change),
caps pixel ratio per tier (Low 0.75×, Medium 1.35/1.25, High 1.5/1.75),
disables shadows and post effects below High, warms shaders in slices
behind the opening card and brace, disposes shadow maps and environment
targets on change, and listens for lost WebGL contexts. It deliberately
avoids the common snippet pattern of marking every material
needsUpdate (and switching shadow map type) on a quality change — that
forces a full synchronous recompile, i.e. the freeze itself. Two
switch-time items remained: a tier change resizes the canvas (black
until the next presented frame), and rapid double-taps could queue a
second resize mid-compile. A deliberate tier tap now presents one frame
synchronously in the same task as the resize — the previous picture
freezes briefly instead of flashing black — and further taps are
ignored until the switch has presented. QA (r27, drive, autopilot)
passes.

### 26 December 2026 (R78) — Opening the menu no longer turns the screen black

The first menu tap switched the phone to High in the background to warm
its shaders — and switching tiers resizes the WebGL canvas, which clears
to black until the next presented frame. With the loop held for the
whole compile, the warm-up read as a black screen for seconds, flashing
again when the tier switched back. That menu-open rehearsal is gone:
menu opens are instant and side-effect free. A saved High tier still
warms behind the brace at entry (at its own size, no resizing); a
deliberate High tap applies deferred and compiles on demand. The freeze
watchdog now also surfaces a lost graphics context in the menu footer
while it recovers. QA (r27, drive, autopilot) passes.

### 26 December 2026 (R77) — Freeze watchdog; post-load warm-up sliced

Freezes of 5–15 seconds during play at Low pointed away from rendering:
the suspects are main-thread lumps landing mid-session. Two are removed
outright: the post-load pipeline warm-up (one synchronous full-scene
compile plus every-texture upload) is now sliced into small batches, and
the synchronous compile is skipped entirely if the visitor entered
through the 60-second failsafe while loads were still running, so it can
no longer land during play as one lump. Backgrounding now hands back
graphics memory after 20 seconds instead of 4 (short app switches no
longer purge every texture, whose re-upload froze the return), and a
lost WebGL context gets 10 seconds to restore before the self-reload
rescue. A freeze watchdog now logs every stall over 1.5 seconds — when,
what you were doing, whether models were still loading, context losses,
time since returning to the app, JS heap — with a one-line summary in the
menu footer (“N freezes logged · last …”), kept on the device for
diagnosis. QA (r27, drive, autopilot) passes.

### 26 December 2026 (R76) — Entry warm-up at your own tier; brace/drop timings held

R75 rehearsed the full High pipeline behind the brace, and on phones
that meant several full-size High renders plus two canvas resizes —
on weaker devices it overran the brace window, so the overlay faded
onto a held frame and the drop started late. The entry warm-up now
stays at the visitor's own graphics tier: no switching, no resizing.
Behind the brace it compiles every material under the settings the
drop will actually use and renders the descent's three viewpoints
once, all deadline-bounded and released well before the drop — so
brace (7s) and drop keep their timings and the descent still finds
its graphics built. The menu-triggered High rehearsal is unchanged.
On the weakest devices a deadline cut still leaves the remainder to
compile during the drop, as before — never later than the old timing.
QA (r27, drive, autopilot) passes.

### 26 December 2026 (R75) — Graphics rehearsal moved behind the brace

The freeze right after the brace screen — and the hitching through the
cinematic drop — was the descent meeting unbuilt graphics: every new
material, texture upload and shadow the moving camera revealed
compiled on the frame that revealed it. Fresh entries now run the
graphics rehearsal behind the brace instead: while the overlay is
opaque, every scene material is compiled in slices and the drop's own
viewpoints (start, middle, end of the descent) are rendered once, so
the drop has nothing left to build. The rehearsal is deadline-bounded
(it hands the visitor's tier back and releases the loop well before
the drop starts; the short invited/calm brace is unchanged), and it
now also runs for visitors already on High, whose drop froze the same
way. QA (r27, drive, autopilot) passes.

### 26 December 2026 (R74) — R73 wait veil removed; brace tips: one, then two

The R73 “one moment” veil is undone completely — it made the graphics
switch feel worse instead of better, so the switch is back to its R72
behaviour (deferred apply, background High rehearsal, no overlay, no
watchdog). On the brace screen the feature tour now shows a single tip
on the first go for the same 4 seconds, then two tips on the second go
for the same 3 seconds — the previous tip is removed, not carried
over. QA (r27, drive, autopilot) passes.

### 26 December 2026 (R72) — The driver now sits on the steering wheel's actual side

R69–R71 put the driver at a fixed right-hand seat with hands on an
invisible anchor — but the luxury models' own steering wheels are
modeled on the car's left. Measured from the models' geometry (ring
clusters in the decoded interiors), every luxury GLB's wheel sits at
about +0.37 m on the car's left, opposite the seat. Each luxury spec
now records its modeled side; when the real model loads, the seat,
the door side and the hand grips all move to that side, so the driver
sits at the visible wheel. Built-in and street cars keep the
right-hand seat their own wheels are built on. QA (r27, drive,
autopilot) passes.

### 26 December 2026 (R71) — Driver's hands uncrossed: they grip their own side of the wheel

Since R69 the driver's hands reached across each other: the right hand
was sent to the left side of the rim and the left hand to the right.
The wheel's local +x is the driver's left (facing +z, their right is
-x), so the two grip angles were assigned to the wrong hands. Swapped
— the right hand now grips just below 3 o'clock on its own side and
the left hand just below 9, for the visitor and the traffic drivers
alike. QA (r27, drive, autopilot) passes.

### 26 December 2026 (R70) — Nobody sits on Eva (or anyone) mid-seating

The visitor could take Eva's desk chair while she was gliding into it —
the seat check only looked at where friends were standing, never at
her. Seats now have one claim check used everywhere (aiming, confirming,
arriving, and restoring a saved seat): Eva's chair is hers while she
sits in it, settles into it, or walks home to it ("Eva is sitting
there"); seats reserved by staff and customers count as taken from the
moment they are picked, not only once sat in; a friend in the seat
still blocks it. Eva herself now waits at her desk approach if the
visitor is in her chair, and settles in once it frees. QA (r27) passes.

### 26 December 2026 (R69) — Graphics switches never block the tap; cars sit on their wheels; drivers hold the wheel

Three fixes. **Graphics freeze:** changing the graphics tier still froze
everything — menu button included — because the tap itself applied the
change synchronously: a new pixel ratio, a resized shadow map, the
full-size post targets and every not-yet-built shader, all inside the
tap. Now the choice paints at once and applies a frame later, never
inside the tap; opening the menu rehearses High in the background —
every material compiled a few at a time with the loop held still, real
frames rendered so the effects targets and shadow map allocate, then
the visitor's tier restored (or the tier tapped meanwhile applied).
Once built, the effects targets stay allocated for the session instead
of being freed and rebuilt on every switch. **Cars in the air:** the
street models were authored floating above their tyres, so every
loaded car hovered a little; each is now measured on load and settled
so its lowest point rests on the ground. **Drivers:** everyone now
sits at the actual steering wheel with both hands on the rim, posed
with the same reach system as the guide's umbrella and drinking-water
poses — the visitor's hands follow the wheel as it turns, every
traffic car carries a posed driver, and each car grew a visible
steering wheel to hold. QA (r27, drive, autopilot) passes.

### 26 December 2026 (R68) — First switch to High no longer freezes

Switching to High for the first time compiled every shader variant at
once on the main thread — post-processing passes, shadow maps and the
full interior-light set — freezing the screen for seconds. The High
pipeline now pre-warms in the background in small slices (pass shaders
compiled to a 1px target, then the scene via compileAsync) when the
visitor opens the menu or shortly after entering, and the chosen tier
is restored afterwards. By the time High is tapped, its programs are
already built; the switch is instant. QA (r27) passes.

### 26 December 2026 (R67) — Map dial vs arrival toast: the measurement bug found and fixed

The R54 height measurement never actually ran: its effect looked for
the status stack on mount, but that stack only renders after the
visitor enters (started), so the observer attached to nothing and
--status-h stayed 0 — the portrait dial sat at its floor under the
arrival toast. The observer now attaches via a callback ref when the
node mounts. As a guarantee independent of measurement, portrait CSS
also rests the dial (and the notices under it) below a floor height
whenever a toast is present (:has), so no toast length can slide over
the dial. QA (r27) passes.

### 26 December 2026 (R66) — Interaction hint pill exactly centred

The “what you're looking at” pill (e.g. Wheelchair Accessible Ramp
during the entry drop) was pinned to the right edge, so it floated
off-centre — most noticeable while the camera descends. It now sits at
the exact horizontal centre of the screen at every breakpoint, at the
same height as before. QA (r27) passes.

### 26 December 2026 (R65) — Simple credit line; VR artwork becomes the app icon

The opening screen's footer dark bar is gone: the credit is now a
single clean line, “Developed by Krishna Yadav”, sitting directly on
the sunset — no successor line, no disclaimer line. The home-screen /
PWA icons (192, 512, maskable, apple-touch, favicon) are regenerated
from the new VR-headset artwork with the SBI keyhole, and the manifest
name drops its parenthetical suffix. Note: because the icon files
changed, the asset cache refreshes once on the next visit. QA (r27)
passes.

### 26 December 2026 (R64) — Brace features: three at a time, first group a full 4 seconds

Four lines at 3 seconds rushed the read. The brace now serves three
features at a time: the first group holds a full 4 seconds, then
groups roll every 3 seconds in sequence until the cinematic drop
starts under the fade (fresh entries ≈7s; invited/calm still land
quickly). QA (r27) passes.

### 26 December 2026 (R63) — Brace features: four at a time for 3 seconds; boot narration shuffled

Last brace change: features now serve four at a time for a full 3
seconds each group, rolling in sequence until the cinematic drop
starts underneath the fade (fresh entries hold two groups, 6s;
invited/calm still land quickly). The opening screen's boot narration
grew a pool of twelve lines (polishing the glass, counting the cash,
lighting the lamps, warming up the engines, and more) shuffled fresh
on every visit — no longer predictable — always ending held on
“Preparing the branch…” while the bar completes. QA (r27) passes.

### 26 December 2026 (R62) — Brace feature roll slowed to 1.5 seconds

The 0.7-second cadence was too hurried to read. Each trio of features
now holds for 1.5 seconds before rolling forward in sequence — within
the same 4-second brace, three comfortable windows before the drop.
QA (r27) passes.

### 26 December 2026 (R61) — Opening screen narrates the boot; brace features roll in sequence

While the branch loads, the opening screen no longer sits on one static
“Preparing the branch…” with a stuck bar. It narrates the work in
stages — Building the branch… · Loading people… · Parking the cars… ·
Launching the boats… · Painting the sky… · Waking the city… — with the
bar and percentage advancing to match, and holding on “Preparing the
branch…” as the final line until ready. The brace screen's features
now roll in sequence: three lines at a time, advancing every 0.7
seconds from a fresh starting point on each entry, keeping the moment
alive until the drop. QA (r27) passes.

### 26 December 2026 (R60) — Brace features: modes named right, sentences polished, bar removed

Correction from the feature list's author: the mood presets are modes —
Rain mode, Night mode, Evening mode. All eight of his hinted features
are now written poetically (luxury cars waiting in Parking, the boat
calling near the bridge, monsoon mood in Rain mode, the branch glowing
under stars in Night mode, gold-painted skies in Evening mode, the
world seen your way across four views, the whole city yours via the
map, Autopilot as your chauffeur), with Hindi and Marathi to match.
The brace screen's loading bar is removed — the rotating features are
the whole show now. QA (r27) passes.

### 26 December 2026 (R59) — Brace screen tours branch features instead of saying “loading”

The repeating “initializing / loading assets” line is gone — announcing
the wait only made it feel longer. In its place the brace screen now
showcases the branch: two feature lines at a time, rotating every 2
seconds from a shuffled pool of 18 (try the luxury cars in Parking, a
boat ride near the bridge, Rain/Night/Evening moods, changing views,
the map, Autopilot, branch tasks, calling Eva, the ramp, trips, and
more), in English, Hindi and Marathi, until the cinematic drop starts
underneath the fade. Fresh entries hold the brace for two pairs (4s);
invited and calm entries still land quickly. QA (r27) passes.

### 26 December 2026 (R58) — Brace screen shows a fresh tip on every entry

The “Brace yourself” moment is restyled toward the reference — sunset
artwork behind a dark veil, the keyhole logo in slowly turning HUD
rings, gold-gradient title, cyan stage line and a glowing blue bar —
and, most importantly, it now spends its second teaching something: a
glass tip box with one simple, genuinely useful tip (walk/drive,
Autopilot, the map, branch tasks, calling Eva, captions, the Avatar
section, saved visits), in English, Hindi and Marathi. Tips are drawn
from the pool at random via a shuffled bag, so entries vary and the same
tip never repeats back-to-back. QA (r27) passes.

### 26 December 2026 (R57) — SBI logo redrawn to the supplied mark

The keyhole badge is now measured from the official logo: the brighter
#1166DD blue, the white dot centred in the circle (it sat high before),
a slightly smaller dot and a slimmer stem running to the circle's edge.
One component drives every appearance — opening card, brand pill and
the returning-visit screen — so they all match at once. The gold bank
home-screen icon is unchanged. QA (r27) passes.

### 26 December 2026 (R56) — Opening screen rebuilt (Concept A): glass card, gold title, avatar picker up front

The start screen now follows the approved reference: navy glass card with
gold trim over the sunset, branch picture with corner brackets, the SBI
keyhole badge overlapping it, a gold-gradient title, and a glowing gold
Enter button with a blue loading bar and ready caption. Avatar choice
moved onto the opening screen as a picker row (‹ faces ›): portraits come
from the single 59 KB faces strip, so picking costs no 3D loading — the
chosen model still loads with the crowd in the background and entry is
never gated on it. The stored choice is preselected, clothes and name
stay in the Avatar panel inside, and the old “choose after entering”
button is gone. Landscape phones get a compact card variant. QA (r27)
passes.

### 26 December 2026 (R55) — Revisits load from the device, not the network

Every app update used to wipe the whole offline cache — the cache name
hashed the built code too — so the ~35 MB of models downloaded again on
the next visit after each release. Two groups were never cached at all:
the luxury cars (18 MB), boats, audio and the draco decoder sat outside
the file list the worker collects. The worker now keeps two caches: a
versioned shell (page + code, refreshed every launch as before) and an
asset cache versioned by the asset files alone, so code-only releases
leave every model, sound and font on the device. The file list collects
all public folders recursively, the AI worker serves stale-while-
revalidate like the other assets, and the app asks the browser to persist
its storage. First visit after this update downloads once; after that,
revisits — even after later code updates — open from the device.
QA (r27) passes.

### 26 December 2026 (R54) — Opening instructions can no longer slide over the map dial

In portrait the full-width opening toast (and any waypoint/people pill in
the same top-centre stack) hangs down over the top-left map dial whenever
its text wraps tall — worst in large-text mode. The stack's live height is
now measured and published as `--status-h`; in portrait the dial rests at
the lower of its usual spot and just below the stack, and the notices
under the dial follow it down, both gliding with a short transition. No
toast length, language or text-size setting can reach the dial now.
Landscape and desktop already kept the stack horizontally clear of the
dial, so they are unchanged. QA (r27) passes.

### 26 December 2026 (R53) — Smaller portrait map dial; landscape map + joystick hug the left edge

On portrait phones the live-map dial shrinks from 76 px to 64 px, so more
of the scene stays visible and the dial stops crowding the centre. In
landscape phones both the map dial and the joystick move from an 18 px
left inset to 6 px (safe-area still honoured), keeping the two flush with
each other while clearing proper visual space in the middle of the
screen. Sizes otherwise unchanged (landscape dial 82 px, stick 102 px).
QA (r27) passes.

### 26 December 2026 (R52) — Phone map-dial sizes actually apply now; menu ❌ can no longer reopen itself

Two root causes from the landscape screenshot. First, cascade order:
the base `.mini-map` rule sits later in the stylesheet than the phone
media blocks, so it silently won at every breakpoint — phones always got
the 118 px desktop dial (and the joystick its full 124 px), which is why
the dial kept touching the stick in landscape despite two resizes. The
breakpoint rules now out-specify the base (`body .mini-map`), so
portrait really is 76 px, landscape 82 px with a 102 px stick — clear
space between dial and stick even on the shortest landscape screens.
Second, the menu reopening: ❌ closes on pointerdown, which unmounts the
panel mid-tap — and that same tap's click then lands on the ☰ (or chat)
toggle that was underneath the panel, instantly reopening it, so closing
took several tries. Every panel close now stamps the time, and the
menu/chat toggles ignore clicks for 450 ms after a close, so the stray
click dies harmlessly; normal taps are unaffected. QA (r27) passes.

### 26 December 2026 (R51) — Map dial and joystick share the same left edge; ❌ closes on the press

Two fixes from the phone screenshot. The map dial sat 8 px closer to the
left edge than the joystick (10/12 px vs the stick's 18 px inset), so the
left column looked staggered; the dial now uses the stick's exact left
inset (`18px + safe-area`) at every breakpoint, so the two dials line up
on one edge. Separately, panel ❌ buttons only closed on the tap's
click — a finger sliding off the button before lifting lost the close,
and the press could fall through to the ☰ underneath once the panel
unmounted. Every ❌ (menu, help, chat, lift, place cards, practice/map
sheets and the car-detail panel) now closes on pointerdown with the
compat click suppressed; keyboard Enter/Space on a focused ❌ still
works through the click path. QA (r27) passes.

### 26 December 2026 (R50) — Driving bar really is bottom-centre now; landscape map dial and stick no longer touch

Bug fix from the phone screenshot: the driving bar's CSS was missing
`position: absolute`, so left/bottom-centre never applied and the bar
rendered in flow at the top-left under the brand, half off-screen. It is
now pinned bottom-centre as intended (in portrait the stick and action
cluster lift above it, as before). Also on short landscape phones the
110 px map dial reached down into the 124 px joystick dial; the dial is
now 86 px and the stick 108 px in landscape, so the two sit comfortably
apart at any landscape height. QA (r27) passes.

### 26 December 2026 (R49) — Compact driving bar with a ▶ that opens car details (outside-tap closes)

The driving bar is now the tight single pill from the screenshot —
steering icon, car name, divider, live speed — with a small ▶ button
after the speed and a car-icon Get out button, in one compact bar so the
scene keeps more room. Tapping ▶ opens the car detail panel (name, specs,
Autopilot destinations, paint for luxury cars, Take over while
autopiloting); tapping ▶ again, its ✕, or anywhere outside it (a tap,
never a drag-look — same rule as the menus) closes it. The panel no
longer sits permanently on screen as a collapsed card: it appears only
when opened, and it closes itself when you get out of the car. It works
for every car you can drive, not only the luxury ones — Autopilot
destinations included; luxury-only extras (blurb, 0–100 figure, repaint)
show only where they apply. QA (r27, autopilot, drive, solid) passes.

### 26 December 2026 (R48) — The exact phone/landscape layout: circular map dial top-left, pin & caption toggles only inside the branch

Following the supplied portrait-phone and landscape screenshots literally:

- **Map dial:** the mini-map is now a circular compass dial in the top-left
  corner under the brand pill — small (76 px) on portrait phones, larger
  (110 px landscape phones, 118 px desktop), with the N marker and the
  floor/city name chip at its bottom (chip hidden on the small portrait
  dial). It is a button, as before: tap it to open the full map. It now
  shows on phones too (previously desktop only), and the desktop view
  switcher returns to bottom-centre — hidden while driving, when the
  driving bar takes that spot, exactly as in the screenshots.
- **Top-right buttons** on phones now sit inside a single pill bar
  (circular buttons in one navy pill), with a taller pill brand at
  top-left.
- **Pin (place tags) and eye (Eva's caption) buttons appear only inside
  the branch** (the branch floor rectangle). Step outside and both
  disappear from the phone bar and the desktop toolbar; come back in and
  they return with their previous on/off state. Their settings still live
  in Help & settings either way.
- **Portrait driving** now matches the phone screenshot: the driving bar
  (car name | speed | Get out) is at the very bottom, and the joystick
  dial — which also gains the screenshot's direction ticks — plus the
  horn/brake cluster (and the luxury panel) lift above it. Landscape
  keeps stick and buttons at the corners beside the bar.

QA (r27, autopilot, drive, solid) passes.

### 26 December 2026 (R47) — Actual placement like the game screenshot: middle cleared, driving bar bottom-centre

R46 changed the theme but left the elements where they always were. This
release really moves them, following the in-car screenshot layout: brand
pill top-left, plain round buttons top-right, the waypoint pill alone at
top-centre, the stick bottom-left, actions clustered on the right, and —
while driving — one bar at bottom-centre: car name, live speed, Get out
(no fake fuel/condition numbers; the app has no such systems, and that was
the one choice asked before building).

- **Top-left column:** under the brand sits the desktop view switcher,
  then the status pills (token, seat prompt, held item, walking-to, tour
  bar). Top-centre now holds only the waypoint pill (plus transient
  toasts), aligned into the top row on landscape phones.
- **Hint pill** (tap / press E) no longer floats in the middle: it sits
  above the right-side action buttons on touch screens, and at the
  bottom-right corner on a computer (stepping left of an open right panel).
- **Driving bar** replaces the old top-centre driving pill. In landscape
  and on computers it is bottom-centre between stick and actions, exactly
  like the screenshot; in portrait phones it sits just above the stick
  row, centred. It re-centres clear of open right panels and of the
  mini-map in narrow windows, as the old centred bars did.
- Walking/driving action clusters, the stick, and every handler are
  unchanged from R46 — placement only. The top-right buttons are now
  rounded squares like the screenshot's chips.

QA (r27, autopilot, drive, solid) passes.

### 26 December 2026 (R46) — The HUD is a game HUD now: grouped, navy glass, tap-outside to close

The buttons did the same jobs as always, but they were scattered — so they
are regrouped the way games lay a screen out, and re-skinned to match:
deep-navy glass with a blue edge over the bright scene, pill buttons, and
the chosen segment of every choice (graphics, view mode, time of day,
language, map floors) lit electric blue.

- **Top:** the SBI pill top-left, plain circular buttons top-right (place
  tags, Eva's text, map, chat, menu), and the waypoint / status pills
  together top-centre. The desktop toolbar is now visibly three groups —
  activities, then sound and display toggles, then the menu — split by
  divider lines.
- **Bottom:** the view switcher stays centred on a computer; the move
  stick is a glowing navy dial bottom-left; touch actions form one cluster
  on the right — and when driving this is a single vertical pair, horn
  above brake. The driving pill top-centre now reads as a driving bar: car
  name, live speed where the luxury panel does not already show it, Horn,
  and Get out.
- **Tap outside closes the sheet.** Tapping (not dragging) anywhere
  outside an open sheet closes it, like any app — the ✕ is still there, and
  a drag to look around past the sheet never closes it; the closing tap is
  also kept from using whatever was behind the sheet. On a phone this
  applies to every sheet (menu, chat, practice, map, avatar…); on a
  computer it applies to the menu family (menu, help, lifts, my models,
  place details), while chat, practice and map panels stay put while the
  scene is in use.

No control changed what it does, and no touch gesture changed: same
buttons, same handlers, only placement, grouping and theme. QA (r27,
autopilot, drive, solid) passes.

### 26 December 2026 (R45) — Autopilot follows the road, in the left lane

Autopilot no longer steers by loose junction points with a corner-cutting
lookahead — the reason it drifted off the carriageway, cut across junction
corners and sometimes went berserk at the joins. Routes are now rebuilt as
a proper left-hand lane path: the road route between crossings is offset
2.1 m to the left (the lane the traffic keeps), joins and exits merge at
the point nearest the start/goal, and every turn is filleted into an arc
inside its junction. Steering follows that lane line itself (Stanley
control) instead of aiming beyond bends, bend speeds come from the path's
curvature, and the off-road joins/exits are crawled. Guards were also fixed
at the source: the old straight-line shortcut for trips under 42 m is gone
for driven routes, the route can no longer overshoot the goal past the
last crossing and U-turn back, re-acquiring a lost line searches only a
window around the last fix instead of teleporting progress across the
route, and if the car somehow leaves the carriageway mid-route it slows
and recovers — or hands back — instead of swinging out at speed. New QA
drives whole journeys in simulation and asserts the car is in the left
lane and on the road (387/387 steps on the carriageway around a corner).

### 26 December 2026 (R44) — Default graphics on phones now starts at Low

The Auto default no longer starts phones/touch devices at Medium: it
starts at **Low** — no shadow pass, reduced interior lights, capped pixel
ratio — so the first entry is as smooth as the device can give. Computers
still start at High under Auto. The menu now says so ("Starts low" /
"Starts high"), and tapping Medium or High there is still saved on the
device and used on the next entry, until changed again.

### 26 December 2026 (R43) — The frame-"saving" logic is gone (it was the freezing)

Several mechanisms were meant to save heat and battery by doing less work,
but each one made motion step visibly — and together they read as freezing
all over the visit. They are removed:

- **No frame cap.** The loop no longer caps at 60 fps, or drops to 30 fps
  when standing still / on a low battery. On 90/144 Hz screens that cap
  produced uneven present intervals (a stutter even on a fast phone), and
  its capped 30 fps fed Auto quality a false reading.
- **No graphics wandering.** Auto no longer steps the tier up/down or
  nudges the pixel ratio mid-session. Every such step resized the canvas,
  recreated the shadow map and rebuilt the effects targets — a hitch every
  few seconds. Auto now picks a sensible tier once for the device (phones
  Medium, computers High) and holds it; Low/Medium/High stay one tap away
  in the menu for anyone whose device still struggles.
- **Shadows every frame.** The shadow map no longer refreshes only every
  3rd/6th/12th frame, which stepped every moving shadow. Its cost stays
  bounded by the fixed per-tier map size.
- **People posed every frame.** Characters are no longer posed at
  30/20/10 Hz by distance, which held each skinned pose for several frames.
- **Labels every frame.** Place tags and Eva's bubble are positioned with
  transforms each presented frame instead of at ~15 Hz, so they no longer
  lag a turning camera in steps; and the once-a-second "frames a second"
  readout no longer re-renders the whole app when the number is unchanged.
- A walker pinned by the crowd now waits a little longer before re-running
  pathfinding, instead of recomputing its route twice a second — another
  periodic hitch.

What was it buying? Heat and battery on paper. In practice the cadence
steps, uneven frame intervals and periodic resizes cost more smoothness
than they saved. Steady limits (fixed tier, pixel-ratio and shadow-size
caps, character culling) now do that job without touching the frame
cadence. A phone may run warmer than before; if it feels hot or slow,
Menu → Graphics quality → Medium/Low settles it in one tap.

### 26 December 2026 (R42) — Mobile map: "Go there now" visible without scrolling

On mobile the full-width map filled the sheet and pushed the destination
bar ("Go there now" / "Clear") below the fold, and drags starting on the
map panned the map instead of scrolling the sheet. The map is now capped
at about a third of the screen height in mobile sheets (centred, zoom
buttons and tapping unchanged), so the bar is on screen the moment a
place is pinned; and touch drags on the city map are no longer captured,
so a vertical swipe belongs to the sheet's scroll while horizontal drags
still pan the map. Desktop panels are unchanged.

### 26 December 2026 (R41) — The conference class is spoken, not mimed

Sanjay at the lectern was gesturing through his slides in complete silence.
He now narrates each slide as it turns while the visitor is in the hall —
in the visitor's chosen language, in his own voice, with lip-sync and
gestures, and as captions when sound is off. Entering mid-slide speaks
that slide; leaving and returning re-speaks it; and the lesson pauses
while Sanjay is chatting with the visitor, a desk panel is open, or Eva
is speaking, resuming at the next slide change.

### 26 December 2026 (R40) — Autopilot thinks: proper lane, vehicle gaps, back-out recovery; traffic never shoves

Autopilot now drives in the traffic lane (the old lane offset left it
straddling the road centre), ends its lookahead just past sharp bends
instead of cutting across their insides into walls, and only accepts
junction crossings whose joining legs run over road or open ground — the
nearest crossing across a building was the "confused which way to go"
aiming through brickwork. It senses vehicles ahead and follows at a gap
(braking early and firmly), yields to crossing traffic, and when wedged —
against a scrape or a car on its line — it backs out a couple of metres,
replots from where it actually is, and carries on (a few times, then hands
back). Boxed in with a vehicle tight behind, it holds still rather than
reversing into it or being shoved forward. Traffic cars likewise no longer
have a "patient" mode that ignored cars ahead and drove through them: they
queue at a bumper gap and creep up gently, and never push through.

### 26 December 2026 (R39) — Enter answers instantly: "Brace yourself" transition, prep behind it

Found why Enter felt like loading even with everything loaded: a plain
white overlay faded over 0.7s from the click (reading as a blank hang),
the first real render — shadow pass, effects targets, HUD mount — landed
right after the click in full view, and Enter fired its audio/AI starts
synchronously before the first frame. Now the click instantly shows a
branded "Brace yourself — Entering the SBI Metaverse Branch…" bar; behind
it the loop presents its first frames and the audio/AI kicks follow a beat
later, out of the way. The cinematic drop starts as the bar fades, so the
descent itself is the first thing seen moving. The white fade is gone
(reduced-motion visitors get a short, static version).

### 26 December 2026 (R38) — Wide touch screens: mini-map lifts clear of the move stick

On tablets, touch laptops and phone desktop-mode (wide windows with touch),
the move stick and the mini-map both anchor to the bottom-left corner, so
the stick sat directly on top of the map. The stick keeps its exact place;
while it is on screen the mini-map now lifts above it and drops back when
the stick goes (view modes without a stick). In narrower wide windows the
touch actions at bottom-right also crowd the view switcher, which then
shows icons only, as it already did beside an open panel.

### 25 December 2026 (R37) — Cinematic drop back everywhere; desktop map/navigation overlap fixed

The opening drop plays on phones again as well as desktop: since R36 every
model and shader is loaded and warmed before Enter, the descent has no
decoding left to hitch on (a reduced-motion preference still lands the
visitor directly). On desktop, the centred bottom bars — the View-mode
switcher and the place hint — could slide over the bottom-left mini-map in
narrower windows, and beside an open panel (Map, avatar, practice) the
re-centring only applied up to 1340px. Now the bars keep their left edge
clear of the mini-map in narrow windows (their centre simply stops moving
left below ~876px, so wide windows are untouched), and beside any open
panel they re-centre in the free space at every desktop width, capped to
that space, while the mini-map rests until the panel closes.

### 25 December 2026 (R36) — No graphics pop-ups; everything loads up front, no deferral logic

Automatic graphics changes (and the low-battery frame saving) no longer pop
anything up over the scene — they happen silently. All the idle-wait and
settling-pause loading logic is removed: people, street cars and trees,
luxury cars, boats, distant trees, birdsong and shader warm-up now load
straight through at boot, and the Enter button stays on "Preparing the
branch…" until they finish (with a one-minute failsafe so a hung download
can never strand anyone on the card). The pass of the card takes longer;
in exchange the visit itself starts with nothing left to decode, so the
opening freezing is gone rather than rescheduled. Normal shadow cadence
applies from the first frame again.

### 25 December 2026 (R35) — Opening freezes: the deferral retuned honestly

The background-loading deferrals were meant to keep the boot and Enter
moments hitch-free, but model decoding blocks the main thread whenever it
runs — so the hitches landed in the opening session instead, in bursts,
with the crowd decoding two or three characters in parallel on phones.
Now: phones skip the cinematic drop entirely (it is pure cost there); the
crowd no longer starts at Enter at all, but follows one model at a time
with settled frames between decodes, after a couple of calm seconds past
the landing; luxury cars and boats likewise pause between models; the
shadow pass refreshes seldom through the drop and the first twenty
seconds; nearby crowd poses update at 30 Hz instead of every frame; and
the follow camera's second collision raycast runs only when needed.

### 25 December 2026 (R34) — Umbrellas actually held; no more standing on water at the pier

The umbrella pole now sits in the gripping right hand (the arm takes the
hold pose, and the pole follows the hand's grip point with a gentle stride
sway) instead of hovering beside a freely swinging arm; Eva likewise holds
hers while walking and frees the hand when she speaks or points. At the
jetty, the land clamp now ends at the pier deck itself — previously it
allowed a strip metres past the pier head and wider than the deck, where
the land height is a fiction over open water. The boats are moored further
apart again (6 m of open water between the hulls, still a step from the
pier corners), boarding accepts a step across that gap, and leaving a boat
now puts the visitor back on the pier deck rather than out over the water.

### 25 December 2026 (R33) — Ten fixes: prompts, rainbow, opening, trembling, boats, jetty, seating, night birds, umbrellas, a big jet

- "Drive this car" / "Sail this boat" now appear only at touching/stepping
  distance, not whenever a drivable vehicle is nearby.
- The rainbow is rebuilt as a per-pixel spectrum shader (distinct bands,
  soft edges) instead of a single-segment ring that read as a flat red strip.
- The opening drop is shorter and lower, the crowd now loads after it lands
  instead of decoding model-by-model through the descent, and shadow
  refreshes are thinned while it plays.
- Driving is steadied: gentler suspension rates, a low-passed acceleration
  squat, and frame-rate-independent camera damping.
- Both boats are properly available (moorings separated so their hulls no
  longer overlap at the pier head), and boats can no longer clip through the
  low sea bridge — they slide along its side.
- The promenade railing now has a gate where the jetty meets it; no more
  jumping the rail to reach the boats.
- Seated at a helm, the skipper eases into the seat, rides the boat's pitch
  and roll, and keeps a hand forward on the wheel.
- No birds fly at night. In rain, everyone outdoors — crowd, pedestrians,
  guards, and Eva — raises an umbrella that leans into their stride.
- A fifth, much bigger airliner crosses low and close (about twice the size,
  a fifth of the height) for a cinematic pass over the branch.

### 25 December 2026 (R32) — Service-worker hash now really tracks the code

Includes the R31 fixes below. One correction to R30: the bundle was hashed
through asset entries only, but at that build stage the JavaScript still
sits in chunk entries (it is inlined into the page afterwards), so the
worker version still did not change between releases — the always-revalidate
shell fetch was what carried updates in the meantime. The hash now includes
the chunks as well, and a rebuilt worker is verified different before shipping.

### 25 December 2026 (R31) — The black stripes under the Urus gone; Autopilot runs each car at its own pace

The Urus's deck was a separate asphalt pad drawn at exactly the same height
as the plaza paving beneath it, so the two surfaces fought pixel by pixel —
the travelling black-and-white teeth under that car, worst in motion. The
car park now simply runs south to include the deck (one asphalt rect, no
pad underneath), and the simple cars' soft shadow decal now hides away with
the rest of the fallback when a real street model lands, instead of doubling
the shadow under it. Autopilot also drops its old universal speed cap
(47 km/h for every car): cruising speed now follows the driven car's own
top speed — a supercar on a long straight now reaches well past 130 km/h in
testing — while braking-distance profiles for bends and the finish keep it
in control, and short hops out of a parking bay stay gentle.

### 25 December 2026 (R30) — Updates actually reach phones: service-worker version fixed

R26–R29 were deployed correctly, but phones kept serving the old build: the
service-worker version was a hash of the template and the model/icon files
only, so code-only releases left `sw.js` byte-identical and browsers never
updated the worker (the shell fetch also honoured the server's 10-minute
HTTP cache). The version hash now covers the built bundle as well — every
release changes it — the shell and AI worker are fetched with
`cache: "no-cache"`, registration calls `update()` on load to beat the
24-hour check throttle, and the menu shows the running version ("Version
R30") so it is obvious which build a device is on.

### 25 December 2026 (R29) — Eva no longer stranded on the ramp; car shadow stripes steadied

A leftover boot line from before Eva had a desk was still teleporting her to
the old ramp greeting spot at startup — with her seated flag set, so she sat
in mid-air outside the entrance and never went home. The line is gone, and
the guide now self-heals besides: if she is ever moved away from her chair
while she believes she is seated, she stands and walks back to her desk
(covered by a new test). The striped glitch that travelled under moving cars
was their contact-shadow decal z-fighting the asphalt at glancing angles:
the decal now floats 5–6 cm above the ground with a stronger polygon offset,
furniture AO quads likewise lifted, and the shadow normal bias raised slightly
so the sun shadow itself does not band either.

### 25 December 2026 (R28) — Smoother decals and shadows; calmer resolution easing

The dark patch that glitched under parked cars came from their contact-shadow
decals: a 64×128 gradient stretched over 5.4 m, seen edge-on. The car and
furniture decals are now 256 px, softer, and anisotropic, and the sun's
shadow camera tightened from 96 m to 72 m so its texels are ~7 cm instead of
~9 cm on phones. The camera's near plane also moved from 6 cm to 10 cm,
which steadies depth precision (and those decals) at distance. Eva's desk
stays where R26 put it; a spot closer to the door was tested and rejected
because the brochure rack seals its way out of the navigation grid.

Two smoothness fixes for reported sticking: dynamic resolution now eases in
smaller steps at longer intervals (2.5 s, 5% at a time, only below 47 fps) —
each pixel-ratio change reallocates render targets, and doing that every
1.5 s hitched on some phones — and the 30 fps stillness cap now engages
after 2.5 s rather than 1.5 s so brief pauses do not toggle the rate.

### 25 December 2026 (R27) — No more forced fullscreen; battery-aware pacing; dynamic resolution

The app no longer asks the browser for fullscreen — not on Enter, not on the
first touch, not for the 360° view. Fullscreen transitions resize the canvas
in steps, and that churn was feeding the lag and the portrait/landscape
black screens. The branch simply fills whatever window it is given.

On the optimisation checklist (LOD, instancing, texture shrinking, shadow
throttling and spawn/despawn culling were already in place), two additions:
when the battery falls to 20% and is not charging, the frame cap drops to
30 fps everywhere until it is plugged in (with a toast to say so); and
Auto quality now scales the pixel ratio smoothly *inside* each tier —
shedding a few percent at a time when the frame rate sags and earning them
back when it recovers — instead of only jumping between whole tiers. A fixed
quality choice is still honoured exactly.

### 25 December 2026 (R26) — Meet Eva at her desk; High looks high again; cooler rendering

The guide is renamed **Eva** (tag, chat, voice and AI persona included) and
she no longer greets you on entry or walks beside you by default. She sits at
her own desk just inside the entrance — there is even a "Guide Desk" stop on
the map — and only rises when you call her: opening a chat question, pressing
the company switch, waving at her, starting the tour or asking her to walk you
somewhere. She greets you when she reaches you, and “wait here” (or stopping
the tour) sends her back to her desk. A returning visit also starts with her
at the desk, unless a tour was running when she left.

Graphics: a phone-cooling change had quietly switched off anti-aliasing and
the soft-shading/glow finish even at High quality, which is why High no
longer looked as it first did. Both are restored at High on every device;
Auto still steps down before a phone struggles (now below 38 fps, back up at
47). The render loop also caps its rate — 60 fps while moving, 30 fps while
standing still, never the 90/120 Hz your screen allows — which is the single
biggest saver of phone heat and battery with no visible loss.

### 25 December 2026 (R25) — Startup: everything non-essential queues behind idle time

The boot burst is now just the world build and the two lead characters.
Street cars and trees join the crowd, distant trees, supercars and boats in
the idle queue (the simple fallback cars and trees stand in until the real
ones land a few seconds later). While the opening card is up — the render
loop deliberately draws nothing behind it — the app now warms the graphics
pipeline in idle time: shaders compile and world textures upload ahead of
Enter, so tapping Enter no longer hitches on hundreds of first-frame compiles
and uploads. (The touch controls are unchanged in this release.)

### 25 December 2026 (R24) — Sharper picture restored, steadier cars, no black first paint, notice board off the stair door

Why phones stopped looking high-resolution: the pixel-ratio caps were tuned
down for cooling and a saved High choice was silently demoted at boot. High
now applies at up to 1.5x on phones (with smaller shadows, and only reached in
Auto with frame-rate headroom), Medium renders at 1.35x on phones, and a saved
High is respected. Car trembling at speed is reduced three ways: model
textures now use maximum anisotropic filtering (roof panels no longer crawl at
grazing angles), the sun's shadow normal bias is raised for the shadow
camera's texel size (less acne shimmer on moving bodywork), and luxury wheel
spin wraps every revolution. A first visit no longer opens on a black page:
the HTML paints a branded loading card instantly, before the script arrives.
In the branch, the notice board hung flat across the fire-staircase door; it
now sits on the same wall south of the water cooler, clear of the doorway.

(The touch-control redesign — brake/accelerator pedals while driving, and a
new home for the corner buttons — is designed and awaiting approval.)

### 25 December 2026 (R23) — People load in sequence, seated skipper, steering fixed, landscape steadied

Opening the branch no longer decodes all eleven characters at once: Riya and
your avatar load first, and the crowd follows when the browser is idle or the
moment you tap Enter. On the water the skipper now sits at the helm (hands to
the wheel, head turning with the steer) instead of standing frozen on deck,
and the boat answers the stick the right way round — pushing right turns the
bow right, as cars already did. Seated drivers sink a little in the low
supercars (F40, SF90, Revuelto, Artura) so their heads stay under the roof
instead of poking through the glass; the tall Urus and the open Elva are
unchanged. In the city map the picked-place bar with its "Go there now"
button now sticks to the bottom of the sheet, reachable even though the map
captures drags to pan itself. Landscape is steadied: the canvas refits on
orientation changes once settled, and the panel frustum is sized from the
canvas rather than the window, which settle at different moments after a
rotation — a mismatch that could leave a black picture. Cooling: Auto quality
now steps down after ~3 s of grace instead of 6, and the recorded birdsong
fetches the robin first with the blackbird waiting for an idle moment.

### 25 December 2026 (R22, cleanup) — Workspace and boot loads trimmed

Baseline clean-up before further improvements. The first-visit service worker
no longer precaches the ~12 MB of people and street models (it fetched them a
second time, in parallel with the app itself); only the shell — page, welcome
art, the Latin font, icons and manifest, about 0.5 MB — is cached at install,
and models enter the cache on first use as before. The distant-tree
photographs, the seven real supercars and the boats now wait for an idle
moment instead of loading in the same breath as the people and street cars
everyone sees first, so entering never competes with background decoding.
Removed dead files: the one-shot `publish.sh` repo creator and an unreferenced
maskable icon SVG.

### 25 December 2026 (R21, hotfix) — No more black screen on entering

Two safeguards after reports of a black screen right after tapping Enter:
the renderer no longer accepts a 0×0 size mid-transition (entering fullscreen
could momentarily report an empty box and leave a black canvas), and the seven
real supercars and the boats now load strictly one at a time, after the street
cars and trees — decoding them all at once could exhaust a phone's graphics
memory and lose the picture.

### 25 December 2026 (R20) — Real supercars & boats to sail, true fullscreen, a proper Start Over

- **Real cars, at last:** the Luxury Collection now holds proper models of the Ferrari SF90 XX,
  Lamborghini Revuelto, McLaren Elva, McLaren Artura, Lamborghini Estoque and Urus, and the
  Ferrari F40 (CC BY 4.0, credited in the app). They load after the branch is already open,
  painted as their makers finished them; the touchscreen panel still repaints them.
- **Boats you can sail:** a wooden jetty on the west beach (walk out along it) with a sport
  cruiser motor yacht and a catamaran sailboat moored either side. Step aboard, sail the bay under
  the sea bridge and out to sea marks — the Bridge Tower, the Mid-Bay buoy, Sunset Point, the
  Far Horizon — each paying rupees into your purse (shown while aboard), with a fair-wind bonus
  every 750 metres. Press E to step ashore back at the jetty.
- **Speed lives in the car:** the separate HUD speed pill is gone. In first-person view the
  dashboard now shows two dials and a digital km/h readout, scaled to each car's top speed.
- **True fullscreen:** tapping Enter asks the browser for real fullscreen (with the system
  bars hidden); if it is refused, the next touch on the world asks again. The status-bar
  colour now matches the world instead of showing white.
- **Start Over means start over:** parked cars return to their bays in their first paint,
  traffic to its starting points, boats to their moorings, people to their posts, and the
  lights to the start of their cycle — not just a trip back to the opening screen.
- **Bridge stays land at the edges:** the cable-stayed bridge's stays now fan from the towers
  down to the parapets instead of meeting the middle of the road.
- **Real birdsong:** distant birds are now recordings (American robin; common blackbird)
  played softly through a distance muffle, instead of synthesized chirps.

### 25 December 2026 (later still) — Full-screen world, the Luxury Collection, Autopilot to anywhere, rainbow in the rain

- **Edge to edge, like a real app:** the world now fills the whole screen with no white
  bars top or bottom — the page is pinned to the phone's dynamic viewport and the system
  bars go dark, so only the metaverse is visible.
- **Voices of birds from far away:** layered, panned birdsong now drifts in from across
  the grounds every few seconds outdoors — a small flock calling far off, not one chirp
  beside you.
- **The Luxury Collection:** seven hand-built supercars in gold-lined bays in the west
  car park (with their own board; the Nocturne Phantom stands on its own deck pad): Montecarlo V16,
  Aurelion GT-R S, Vantara Spyder, Solenne E-GT, Oberon Limousine, Argento Freccia and
  Nocturne Phantom — 97 to 148 km/h, with real mirrors, spoilers and showroom blurbs.
- **Tesla-style controls in the driver's seat:** sitting in a luxury car brings up a
  touch panel with the car's name, blurb and specs, a paint-colour change button, and
  Autopilot destinations.
- **Pick a place on the map and just arrive:** tap a destination in the city map and
  the car drives itself there — backing out of its bay, following the roads, waiting
  for people and traffic, announcing "Arrived". Touch any driving control and you are
  instantly back behind the wheel. On foot, the same tap makes your avatar walk there
  by itself — no manual navigation. Inside the branch it still walks you out first.
- **Rainbow:** when it rains by day or at sunset, a double rainbow arcs across the sky
  opposite the sun and fades gently in and out with the showers.


### 25 December 2026 (later still) — Menu graphics, calmer HUD, luxury SUV, fuller wardrobes

- **Graphics quality** now sits at the very top of the main menu as Auto / High / Medium /
  Low pills — no more digging through Help and settings (which keeps a small signpost).
- The phone HUD is smaller and glassier: 36 px translucent buttons, tighter spacing, and
  proper room for the SBI Metaverse logo, which no longer gets squeezed.
- **Quiet indoors:** traffic murmur, jet sound and surf all drop away the moment you step
  inside the branch, and only come back when you step out.
- A midnight **Luxury SUV** stands in the far parking row (the parking is now signed at
  both ends, with a board by its row). It pulls away faster and tops out around 97 km/h.
  Striking anything at speed lands with a proper thud, scaled to the hit, and waiting
  drivers honk sooner when you get in their way.
- **Staff voices fixed:** long answers are now read sentence by sentence, so a phone
  voice no longer vanishes after a word or two, and the whole answer is heard.
- Faint birdsong from far across the grounds drifts in now and then when you are outdoors.
- Three more people join "Your avatar" — a businesswoman and two security guards (14 in
  all) — plus character presets (The Banker, The Executive, The Doctor, The Guard, The
  Student and The Successor), maroon, peach and silver tops, and burgundy and white
  bottoms.
- Credit reads: **Developed by Krishna Yadav, Successor of Doctor Doom.**
- The opening screen is now a frosted-glass card floating over our own bridge at sunset
  (captured inside the metaverse), carrying the wide branch photograph, a gold Enter
  button and a hairline loading bar — minimal, premium and gold, with nothing else
  competing for attention.

### 25 December 2026 (later still) — Sea waves, proper birds, four planes, automatic graphics

- A gentle surf sound rises and falls near the shore and fades inland — soft brown noise
  swelling like lines of waves rolling in, hushed inside the branch.
- The flat sky-birds are now modelled birds with plump bodies, heads, beaks, fanned tails
  and two-panel wings that beat at the shoulder; the seagulls over the bay share the model.
- Graphics gains an **Auto** mode: computers start at High, phones at Medium, and Auto then
  follows the frame rate — down if the device struggles, back up when it has headroom.
- Two quick buttons in the top corner (and in the menu) switch the floating place-name
  tags and the words floating above Riya on and off whenever you like.
- Two more airliners join the sky — four in all, each on its own route, with better-shaped
  swept wings, winglets, engine nacelles, a blue tail fin and a window band.
- The start screen now carries its developer credit, and nothing renders behind that
  screen any more, so an idle phone stays cool while you read it.

### 25 December 2026 (later still) — Visible aeroplanes, bird song and seagulls

- Aeroplanes now appear much closer (about 1.5 km instead of 3.6 km), lower and larger, and
  pass more often — you should actually see them crossing, with their trail, not just hear
  the faint jet sound from the ground.
- Birds chirp outside the branch: short synthesized songs drift in while you are outdoors.
- Seagulls circle over the bay and low along the shore, gliding between wingbeats; near the
  water you may also hear an occasional gull's cry.

### 25 December 2026 (later) — Cooler phones, tidier tags, busier sky

- Phones start at Medium graphics instead of High, shadow maps refresh a few times a
  second instead of every frame, and a device that stays slow steps its quality down by
  itself (kept, and announced with a toast) so it stops heating up.
- Branch place tags no longer float through the glass: they show only while you are inside
  the branch, and a new Help and settings switch turns all place tags off.
- Birds now fly real circuits — five flocks (sea front, avenue, north towers, sea bridge,
  eastern town) plus small birds flying palm to palm along the shore — instead of hanging
  in one corner of the sky.
- Aeroplanes pass more often and a little closer, with a faint jet sound that swells as
  one crosses overhead.

### 25 December 2026 — Polished icon, dynamic voices, smarter people, living city

- New app icon: navy and gold bank front, more modern and classy.
- The small white circle in the centre of the screen is gone.
- Riya's words above her head show only while she speaks, then disappear at once.
- Staff and visitors look at you when they say hello or answer. Their hands follow the
  words: namaste or a wave for greetings, pointing at a form or a direction, offering a
  card or paper, counting notes and stamping papers at the desk. Their lips keep moving
  until the line ends, in English, Hindi and Marathi.
- If you close a staff chat panel, the answer keeps speaking. It stops if you walk away
  or clearly turn away.
- Announcements play only while you are inside the branch premises.
- All voices are now generated on your device, matched to the language and the person
  speaking — every answer, prepared or free-form, in the same voice. Nothing is downloaded
  for speech, and the site is about 20 MB lighter.
- Clouds are puffier and shaded by the sun. Three flocks of birds circle the city, there
  are more cars on the roads, and a passing car's sound rises and falls as it crosses you.
- Your avatar now stays in the exact spot and facing you left it in; turning the camera
  does not turn the person, and the facing is remembered between visits.

### 24 December 2026 — A living branch

- Richer hall materials and light, a grand entrance with welcome screen, plants and a
  greeting guard, and a premium lounge upstairs with a relationship manager.
- A short cinematic arrival, a working branch (tokens, waiting, counters), driving your
  own car anywhere in the city, a city map, traffic that follows the rules, and aeroplanes
  passing high overhead.
- Entered in avatar view; four view modes (Avatar, POV, Cinema, Orbit) under one button.

## Why it exists

Many people find a branch confusing: which counter, which slip, what to ask, and whom to
trust on the phone. Here they can make every mistake for free. Three rules shape the app:

1. **Nothing is forced.** There is no fixed route. A visitor can wander, talk, sit, play a
   mission or only look at the sea. A complete step-by-step counter visit was left out of
   the 3D world on purpose, to keep it flexible.
2. **Nothing needs an account or a server.** It is a static site. What a visitor does stays
   on their own device.
3. **Safety answers are never improvised.** Questions about fraud, lost cards, PINs and EMI
   always get a prepared answer, also when a real AI model is switched on.

## Features

### The branch

- **Ground floor:** reception, token machine, counters 1 to 5, desks for accounts, loans,
  customer service, insurance and YONO, ATMs, cash deposit machine, kiosks, passbook
  printer, writing desk, leaflet stands, water cooler, lounges, washrooms, cash office and
  vault.
- **First floor:** a premium lounge with a coffee machine and a window to the sea, a foreign
  exchange desk, a practice table with tablets, an open class about safe banking, three
  relationship managers, the branch manager, operations, loan processing and washrooms. Lifts
  and stairs lead up.
- **The entrance:** a guard who welcomes you, a wooden wall behind reception, a large welcome
  screen and plants. Polished stone reflects the hall, and by day a patch of sunlight from the
  roof window moves slowly across the floor.
- **A working branch:** customers take a token, sit down, go to the counter when they are
  called, and leave. Staff type, stamp papers and count notes.
- **Private rooms** stay shut until Riya gives permission or the guided tour goes there.
- **Digital help screen** in the hall that can be touched or typed on.
- **Solid world:** walls, furniture, people, trees, railings and moving cars stop you.

### Your own avatar

- Eleven people, thirteen choices for the top, and nine for the trousers or skirt, plus a
  "Surprise" button.
- Your name appears to friends, in the welcome when you come back, and on paper slips.
- While you choose, the camera turns round so that you see yourself from the front, standing
  or seated. Friends see the change at once.
- **Sitting:** any free chair, sofa or bench asks before you sit down. From one chair to
  another you get up first, then sit on the new one. **Greeting:** people you greet answer you.
  Waving works standing or seated: from a chair you stay seated, raise your hand and say hi.

### Things to pick up and use

- **Water cooler:** take a paper cup. It holds three sips, and the level goes down.
- **Leaflet stands:** four leaflets, about safe banking, savings, home loans and family
  insurance. Read one, carry it with you or put it back.
- **Writing desk:** fill in a pay-in or withdrawal slip with name, account number, amount in
  figures and in words, and a signature. Mistakes are explained. Hand the slip over at
  counter 2 (deposit) or counter 1 (withdrawal), and the practice balance changes.
- What you hold is visible in your hand, and a bar at the top offers to drink or read.

### Staff who talk

- Everybody at a desk has a name, a voice and answers about their own work: nominations,
  PAN and cash, torn notes, loan papers, credit scores, lockers, insurance and more.
- You can tap a suggested question or type your own. If it belongs to another desk, they
  send you there and can walk you to it.
- The answers are written in advance and work without a connection.

### Cars and the city

- **Drive:** walk up to a car in the car park left of the building and press `E`, or tap
  **Drive this car**. A car you placed yourself under My models can be driven too. All views work at the
  wheel. Keep left and stop at red: a note tells you when you did not.
- **Other drivers** keep left, keep their distance, stop at red lights and let people cross.
- **Now and then** an airplane passes high above.
- **City map:** the second tab of the map shows the streets beyond the branch. Mark a place and
  drive there, or go there at once.

### Voices

- Riya, the staff and the announcements speak with voices generated on the device: every line,
  prepared or free-form, uses a voice matched to the language and to the person speaking.
  Announcements are only heard while you are on the branch premises.
- Announcements have a switch of their own in the menu.

### Map

- A small map on larger screens shows both floors, you, Riya, your friends and the route.
- The full map has 37 places. Tap one, or any free floor, and you walk there around the
  furniture, through doors and by lift. Any step of your own ends the walk.
- For a private room the map says so and offers to ask for permission.

### Riya, the guide

- She answers in English, Hindi or Marathi, by text or voice, and can walk you to places.
- She walks along in customer areas, waits outside private rooms, waits when you fall behind
  on the way, and stays where she is when you say "wait here".
- By default her answers are matched on the device. For open questions you can add a real
  model: your own free Google AI key, kept in your browser, or Qwen3.5 2B running on your
  computer's graphics card.
- A guided tour shows both floors.

### Practice banking

- Counter visit, ATM, cash deposit machine, kiosk, account opening with a sample passbook,
  and a loan calculator with EMI.
- Three safety missions: withdraw ₹500 safely, spot a fake bank call, and block a lost card.
  Finishing them earns a practice certificate.
- WhatsApp banking: a practice chat with a code, balance, mini statement and a fake message
  to spot. A second tab opens SBI's own WhatsApp chat or the missed call number for the real
  balance. That answer stays on your phone; this site never sees it.

### Visiting together

- Up to six people share one visit through a link. They see each other walk, sit, wave and
  chat, each with their own avatar and name.

### The world outside

- Day, sunset, night and rain. A sea with a bridge, a skyline and a curved horizon.
- **Trees:** the ones you can get close to are full 3D models. Palms along the promenade have
  a curved, ringed trunk and real leaf outlines. Trees further away are pictures of the same
  models taken from eight sides and three heights, so they keep their shape from the street,
  from a window and from the air.
- Moving cars, street lamps, shops and buildings with lit windows at night.

### Comfort and access

- **Come back later:** after a while in the background, the visit goes on where it stopped,
  with the same place, seat and conversation. Once the app is closed, it opens on the start
  screen, which offers to continue.
- Larger text, captions and a simple mode under Help and settings.
- A layout made for phones, upright or sideways, with thumb controls.
- Installable: Chrome on Android offers **Install app**; on iPhone use **Share, Add to Home
  Screen**. After the first full load it also opens offline.
- VR headset mode, and a phone mode in which you look around by moving the phone.
- **My models:** place your own `.glb` or `.gltf` file in the branch.
- Graphics quality starts at High on computers and Medium on phones. Help and settings has
  all three tiers, your choice stays, and a device that cannot hold its frame rate steps
  down one tier by itself so it does not heat up.
- Floating place tags show only on the side of the glass you are standing on: branch tags
  inside the branch, street tags outside. They can be switched off in Help and settings.

## Controls

| Action | Computer | Phone |
| --- | --- | --- |
| Walk, run, jump | `W` `A` `S` `D`, `Shift`, `Space` | Left thumb, run and jump buttons |
| Look around | Click the scene, then move the mouse | Drag; pinch to zoom |
| Use, sit, talk | `E` or click | Tap, or the hand button |
| Drink or read what you hold | `F` | The bar at the top |
| Wave | `H` | Waving hand button |
| Map | `M` | Map button |
| Ask Riya | `G` | Speech bubble |
| Practice banking | `B` | Menu |
| Day, sunset, night | `N` | Menu |
| Drive, steer, brake | `W` `S`, `A` `D`, `Space` | Left thumb, brake button |
| Get into or out of a car | `E` | Tap the note, or the hand button |
| Horn | `H` | Horn button |
| View mode: avatar, POV, film, from outside | `1` `2` `3` `4` | Menu |
| Close, stop walking | `Esc` | Close or Stop button |

## Privacy

- Practice balance, avatar, slips, conversation and position are kept in the browser's own
  storage. A cookie that ends with the browser notes only that a
  visit is open. **Start over** in the menu goes back to the start screen.
- Typed questions are not sent anywhere unless you add your own Google AI key; then they go
  to Google. The other model runs entirely on your computer.
- Voice input uses the browser's own speech service, which may work online.
- In a shared visit the browsers connect directly; public relays only introduce them, and
  each person's network address is visible to the others' browsers.
- Models you place are read on your device and never uploaded.

## How it is built

React 19, three.js 0.170, Tailwind CSS 4 and Vite 7. There is no backend and there are no
built-in keys. The building, its materials and most scenery are made in code.

| Folder | What is in it |
| --- | --- |
| `src/App.tsx` | The engine loop, input, camera, toolbar, menus and panels |
| `src/index.css` | The design system: white panels, one blue, dark panels at night (`.is-night`) |
| `src/bank/` | Practice banking, Riya's prepared answers (`riya.ts`), staff answers (`staff.ts`), leaflets, slips |
| `src/sbi/` | The 3D world and everything that moves in it |
| `src/ai/` | The optional AI models and the facts they are given |
| `src/together/` | Shared visits: messages, friends, panel |
| `src/components/` | Phone controls, avatar panel, map, own models, install button |
| `qa/` | Tests; see `qa/README.md` |
| `tools/` | Scripts that made the portraits, the clothes mask and the distant trees |

Files worth knowing in `src/sbi/`:

- `world.ts` builds the branch and lists every place (`hotspots`); `places.ts` puts them on
  the map; `nav.ts` finds routes; `autowalk.ts` walks them for the visitor.
- `player.ts`, `avatar.ts`, `look.ts` (people and clothes), `limbs.ts` (arm poses) and
  `held.ts` (cup, leaflet, slip) are the visitor.
- `guide.ts` and `manners.ts` are Riya; `npcs.ts` is staff and visitors.
- `horizon.ts` (sea, skyline, sky), `street.ts`, `city.ts`, `palms.ts` and `farTrees.ts` are
  outdoors; `rooms.ts`, `facade.ts` and `effects.ts` are light, outer walls and finish.
- `entrance.ts` and `upstairs.ts` build the entrance and the first floor.
- `roads.ts` knows the streets; `traffic.ts` drives the other cars, `drive.ts` the visitor's;
  `planes.ts` and `cityplan.ts` are the airplanes and the city map.
- `voices.ts` names the voices; `audio.ts` matches each line to a device voice by language
  and gender, so new texts speak at once with nothing to record or download.
- `chairs.ts` takes the visitor from one chair to another.
- `lean.ts` lowers the load on weak devices; `quality.ts` applies the chosen graphics quality.

**To add a leaflet**, add an entry to `src/bank/leaflets.ts`. **To add a question for staff**,
add it to that job in `src/bank/staff.ts`. Both need the three languages. **To add a place to
the map**, add its hotspot id to `src/sbi/places.ts`; `qa/walk.test.ts` checks that people can
walk there.

The people are licensed, rigged Microsoft Rocketbox models with captured movements, served
with the site. A file that does not load never blocks entry; a Retry button appears. For a
new person keep Rocketbox's forward direction (+Z), metric size and bone names.

## Run, test and publish

```bash
npm install
npm run dev       # development
npm run build     # production build in dist/
npm run preview   # look at the production build
```

- Publish the **whole `dist/` folder**, including `models/`. Headset mode and installing need
  HTTPS or localhost.
- `.github/workflows/pages.yml` builds and publishes on every push to `main`.
- `vite.config.ts` writes `dist/sw.js` from `src/sw.js`, for offline use.

## How it grew

1. **First version:** the branch with GitHub Pages publishing.
2. **Installable**, with offline support.
3. **Phones first:** new touch layout, realistic cars and trees, a help screen that works.
4. **A real outside and real tasks:** sea, skyline, sunset and rain; practice banking and
   safety missions; Riya in Hindi and Marathi; captions, larger text and simple mode.
5. **Together and smarter:** shared visits, optional AI models, richer walls and light.
6. **New look:** one typeface, one blue, clear icons, fewer buttons, new start screen.
7. **A world that behaves:** visits that continue, solid objects, sitting, greeting, and a
   Riya who knows when to follow and when to wait.
8. **More to do:** your own avatar, things to pick up, staff who talk, the map, greeting from
   a chair, and natural trees all the way to the horizon.
9. **WhatsApp banking:** practise the chat, then open the real one. Steadier people on the
   street, chairs that ask first, and a graphics quality that stays as chosen.
10. **A living branch:** new entrance, light and first floor, customers who come and go, natural
    voices for every answer, cars to drive, traffic with rules, and a map of the city.

## Known limits

- Shared visits do not connect on some office and mobile networks.
- The model that runs on your own computer needs a recent graphics card and a large download.
- Speech input, and the voice for free-form answers, depend on the browser; Marathi and Hindi
  are missing on some devices.
- Prepared answers follow public rules as known in December 2026. Always check with a branch.

## Credits

- **Developed by:** Krishna Yadav, Successor of Doctor Doom.
- **People and movements:** Microsoft Rocketbox Avatar Library (MIT), converted with
  rocketbox-threejs (MIT). See `public/models/people/CREDITS.txt`.
- **Cars:** "Generic passenger car pack" by Comrade1280 (CC BY 4.0), adapted.
- **Trees:** made with EZ-Tree by Daniel Greenheck (MIT), bark from Poly Haven (CC0). The palms
  are our own, with an AI-generated leaf picture. See `public/models/street/CREDITS.txt`.
- **Typeface:** [Anek](https://github.com/EkType/Anek) by Ek Type (SIL Open Font License 1.1,
  `public/fonts/OFL.txt`). **Icons:** [Phosphor](https://phosphoricons.com) (MIT).
- **Shared visits:** [Trystero](https://github.com/dmotz/trystero) (MIT). **AI on your
  computer:** [WebLLM](https://github.com/mlc-ai/web-llm) with Qwen3.5 2B (Apache 2.0).
