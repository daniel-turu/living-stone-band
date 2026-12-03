# Church Band Management App

## 1. Purpose

A mobile-first web application designed for a church music/band team to manage songs, musicians, Sunday service selections, rehearsals, assignments, and communication.

The application should feel like an **Android app**, even though it is a web application.

The main goal is to make it easy for the music leadership to:

* Maintain a central song library
* Manage band members
* Select songs for a Sunday service
* Assign leaders and musicians to songs
* Organize the order of songs
* Prepare rehearsals
* Keep historical records
* Share the final Sunday arrangement to WhatsApp

WhatsApp remains the band's primary communication/chat platform. The application does not need to replace WhatsApp.

---

# 2. User & Permission System

Every person added to the system should have both a **system role** and one or more **musical roles**.

## System Roles

### Admin

Full control of the application.

Can:

* Manage users
* Manage system roles
* Add/edit/delete songs
* Create and manage services
* Manage rehearsals
* Manage categories
* View history
* Configure application settings

### Music Leader

Responsible for planning and coordinating the music/band.

Can:

* Create Sunday services
* Select songs
* Arrange song order
* Assign song leaders
* Assign musicians
* Create rehearsals
* Update service arrangements
* Share service plans to WhatsApp
* View song/member history

### Band Member

Can:

* View assigned services
* View assigned songs
* View song information
* View rehearsal information
* Indicate availability
* View personal assignments

Permissions should be configurable later if necessary.

---

# 3. Musical Roles

A user can have multiple musical roles.

Possible roles:

* Singer
* Acoustic Guitar
* Electric Guitar
* Bass Guitar
* Keyboard
* Drums
* Percussion
* Saxophone
* Trumpet
* Other Instrument
* Sound Engineer

A person's **system role** and **musical role** are separate.

Example:

> John
> System Role: Music Leader
> Musical Roles: Singer, Acoustic Guitar

---

# 4. Band Member Management

The system should maintain a complete record of band members.

Member information:

* Full name
* Profile photo
* Phone number
* WhatsApp number
* System role
* Musical role(s)
* Instruments
* Active/inactive status
* Date added
* Notes

## Member Profile

A member's profile should show:

* Their information
* Their musical roles
* Songs they have led
* Songs they have played
* Upcoming assignments
* Past Sunday assignments
* Rehearsal participation

---

# 5. Song Library

The application should have a central song database.

Each song can contain:

* Song title
* Artist/composer
* Category
* Key
* BPM
* Lyrics
* Chords
* YouTube link
* Audio/practice link
* Difficulty
* Notes
* Tags
* Date added
* Active/inactive status

## Song Categories

Examples:

* Praise
* Worship
* Opening
* Closing
* Offering
* Thanksgiving
* Communion
* Special Ministration
* Choir
* Other

Categories should be configurable by an admin.

---

# 6. Song Search & Filtering

Users should be able to quickly find songs.

Search by:

* Song title
* Artist
* Category
* Key
* Tag

Filter by:

* Praise/Worship/etc.
* Key
* Difficulty
* Recently used
* Most used
* Never used
* Active/inactive

---

# 7. Song Details

Opening a song should show everything needed by the band.

Example:

**Way Maker**

* Key: G
* BPM: 72
* Category: Worship
* Difficulty: Medium

### Resources

* Lyrics
* Chords
* YouTube reference
* Audio/practice track

### History

* Last performed
* Number of times performed
* Previous leaders
* Previous musicians

This makes the song library useful beyond simply storing song names.

---

# 8. Sunday Service Planning

This is the **core feature of the entire application**.

A Music Leader/Admin should be able to create a service for a specific Sunday.

Example:

**Sunday, October 11**

Then:

1. Select songs
2. Arrange their order
3. Assign a leader
4. Assign musicians
5. Add notes
6. Save the service
7. Share the final plan to WhatsApp

---

# 9. Song Order

Songs should be reorderable.

Example:

1. Opening Praise
2. Praise Song
3. Worship Song
4. Worship Song
5. Closing Song

The leader should be able to drag songs into the correct order.

---

# 10. Song Assignment

Each song can have its own team.

Example:

### Way Maker

Leader:

* John

Backup Vocals:

* Mary
* Grace

Guitar:

* Daniel

Keyboard:

* Peter

Drums:

* Michael

Each assignment should be recorded.

---

# 11. Service Team

The Sunday service should also have an overall team.

Example:

**Sunday Team**

### Vocals

* John
* Mary
* Grace

### Instruments

* Daniel — Guitar
* Peter — Keyboard
* Michael — Drums

### Sound

* David

This allows the leader to see the complete team at a glance.

---

# 12. Member Availability

Members should be able to indicate whether they are available for a particular Sunday.

Options:

* Available
* Not Available
* Maybe

The music leader should be able to see availability before assigning people.

This helps prevent assigning someone who already said they cannot attend.

---

# 13. Sunday Service Status

Services should have a lifecycle.

Possible statuses:

* Draft
* Planning
* Confirmed
* Completed
* Cancelled

This prevents confusion between a rough plan and the final Sunday arrangement.

---

# 14. Sunday Service History

Every Sunday should remain recorded.

Example:

**Sunday, October 4**

Songs:

1. Song A
2. Song B
3. Song C
4. Song D

Team:

* John — Lead
* Daniel — Guitar
* Peter — Keyboard
* Michael — Drums

This creates a historical record of the band's activities.

---

# 15. Duplicate Previous Service

A very useful feature.

A leader should be able to select:

> Duplicate previous Sunday

Then modify:

* Songs
* Order
* Leaders
* Musicians
* Notes

This saves time when the team is similar from week to week.

---

# 16. Song Usage History

The system should automatically track when songs are used.

For every song:

* Last used date
* Number of times used
* Previous services
* Previous leaders
* Previous musicians

This allows the leader to make better song selections.

---

# 17. Avoid Repeating Songs

The application should warn the leader when selecting recently used songs.

Example:

> ⚠️ This song was used last Sunday.

or:

> This song was used 2 weeks ago.

This should be a warning, not a restriction.

The leader should still be able to use the song.

---

# 18. Song Suggestions

When planning a Sunday, the system can help suggest songs based on:

* Category
* Previous usage
* Recently used songs
* Song difficulty
* Available musicians
* Service type

Example:

> Need a Worship song?

Show suitable songs from the library.

Later this could become an intelligent recommendation system.

---

# 19. Rehearsal Management

Create a rehearsal connected to a Sunday service.

Example:

**Saturday Rehearsal**

Date:
Saturday, October 10

Time:
5:00 PM

Related Service:
Sunday, October 11

Songs:

1. Way Maker
2. Goodness of God
3. Song C
4. Song D

---

# 20. Rehearsal Song Status

Each song can have a preparation status:

* Not Started
* Practicing
* Needs Work
* Ready

This helps the leader know which songs require attention.

---

# 21. Rehearsal Notes

The leader can add notes such as:

> Start softly.

> Guitar comes in after second verse.

> Key change after chorus.

> Drums enter on final chorus.

These notes should be visible to the relevant musicians.

---

# 22. Practice Resources

Songs can contain practice resources:

* YouTube video
* Audio
* Instrumental
* Lyrics
* Chords
* Reference recording

Members should be able to open these directly from the app.

---

# 23. WhatsApp Integration

WhatsApp should be treated as the band's main communication channel.

The application should generate a clean message from the Sunday plan.

Example:

**🎶 SUNDAY SERVICE — OCTOBER 11**

**1. Way Maker**
Key: G
Leader: John
🎸 Daniel
🎹 Peter
🥁 Michael

**2. Goodness of God**
Key: D
Leader: Mary
🎸 Daniel
🎹 Peter
🥁 Michael

**3. Song C**
Key: C
Leader: John

**Rehearsal:**
Saturday — 5:00 PM

Please review your assignments before Sunday.

The user should be able to tap:

**Share to WhatsApp**

and send the generated message to the church/band WhatsApp group.

---

# 24. WhatsApp Sharing Options

Eventually support different messages:

### Full Service Plan

Songs + team + rehearsal.

### Song List Only

Just the songs.

### Personal Assignment

Generate a message for one member.

Example:

> Hi Daniel 👋
> You have been assigned guitar for Sunday's service.
>
> Songs:
>
> 1. Way Maker — G
> 2. Goodness of God — D
>
> Rehearsal: Saturday, 5 PM.

### Rehearsal Message

Only rehearsal information.

---

# 25. Notifications

The application can notify members about:

* New Sunday assignment
* Assignment changes
* Rehearsal updates
* New songs
* Service confirmation
* Changes to song keys
* Changes to rehearsal time

WhatsApp can remain the primary communication channel, so the app does not need to become another chat platform.

---

# 26. Announcements

Music leaders/admins can post important announcements.

Examples:

* Rehearsal cancelled
* New rehearsal time
* Special ministration
* New song
* Instrument needed
* General band announcement

---

# 27. Dashboard

The dashboard should prioritize what is happening **now and next**.

Show:

* Upcoming Sunday
* Selected songs
* Assigned team
* Rehearsal
* Member availability
* Recent activity
* Recently used songs
* Pending tasks

The dashboard should not feel like an administration panel.

It should feel like a **mobile church-band app**.

---

# 28. Personal Member Dashboard

When a normal band member logs in, they should primarily see:

### My Next Service

* Date
* Songs
* My role
* My assigned instrument
* Key
* Rehearsal time

### My Upcoming Assignments

Show upcoming services and assignments.

### Practice

Quick access to:

* Lyrics
* Chords
* Audio
* YouTube references

---

# 29. Activity History

Keep a record of important actions.

Examples:

* John added Song A
* Daniel assigned Mary to Song B
* Key changed from G to A
* Sunday service confirmed
* Rehearsal time changed

This is especially useful for leadership.

---

# 30. Admin Management

Admin should be able to manage:

* Users
* Roles
* Song categories
* Musical roles
* Service types
* Band settings
* Church information
* WhatsApp message templates

---

# 31. Search Everything

A global search can eventually search:

* Songs
* Members
* Services
* Rehearsals

Example:

Search:

> "Way Maker"

Results:

* Song
* Previous Sundays
* Leaders
* Musicians
* Rehearsals

---

# 32. Favorites

Members can favorite songs they frequently practice.

Useful for:

* Personal practice
* Frequently used songs
* Quick access

---

# 33. Song Notes

Allow notes at different levels.

### General Song Note

> Use original key during rehearsal.

### Service Song Note

> Start acoustic only.

This distinction is important.

A general note belongs to the song.

A service note belongs only to that particular Sunday.

---

# 34. Key Management

Store the normal/default key for each song.

When planning a service, the leader should be able to override it.

Example:

Song default:

> Key G

Sunday:

> Key A

The original song remains in G, but the Sunday arrangement records A.

---

# 35. Transpose

Later, add a transpose function.

For example:

Song is in:

> G

Member selects:

> A

The app can display the corresponding chord changes.

This would be particularly useful for musicians.

---

# 36. Statistics

Eventually provide useful statistics.

Examples:

### Song Statistics

* Most performed songs
* Least performed songs
* Recently performed
* Most requested

### Member Statistics

* Number of services served
* Number of songs led
* Number of instrument assignments

These should be used for records, not competition.

---

# 37. Offline / PWA Support

Because this is intended to behave like an Android application, make it a **Progressive Web App (PWA)**.

Members should be able to:

* Install it on Android
* Open it from the home screen
* Cache important information
* View recent service information with poor internet connectivity

The app should feel like a native Android application rather than a traditional website.

---

# 38. Responsive Mobile-First UI

The primary design target should be:

**Android phone**

Then:

* Tablet
* Desktop

Use:

* Bottom navigation
* Large touch targets
* Cards
* Floating action buttons where appropriate
* Mobile-friendly forms
* Swipe/drag interactions
* Minimal tables
* Clear status indicators

Avoid designing it like an admin dashboard first.

---

# 39. Security

The system should have:

* Authentication
* Role-based authorization
* Protected admin functions
* Secure password handling
* Session management
* User activation/deactivation
* Audit history

Only authorized leaders should be able to modify Sunday plans.

---

# 40. Data Relationships

The main entities should be:

```text
Church
  │
  ├── Users
  │     ├── System Role
  │     └── Musical Roles
  │
  ├── Songs
  │     ├── Lyrics
  │     ├── Chords
  │     ├── Resources
  │     └── Usage History
  │
  ├── Sunday Services
  │     ├── Songs
  │     ├── Song Assignments
  │     └── Team
  │
  ├── Rehearsals
  │     ├── Songs
  │     └── Attendance/Preparation
  │
  └── Announcements
```

---

# 41. MVP — Build These First

Do **not** build everything above in version 1.

The first usable version should contain:

### Authentication

* Login
* User roles

### Members

* Add member
* Edit member
* System roles
* Musical roles
* Member profiles

### Songs

* Add song
* Edit song
* Song library
* Search
* Categories
* Song details
* Lyrics
* Key
* BPM
* YouTube/resource link

### Sunday Planning

* Create Sunday
* Select songs
* Reorder songs
* Assign leaders
* Assign musicians
* Change song key
* Add notes
* Confirm service

### Availability

* Available
* Not available
* Maybe

### Rehearsal

* Create rehearsal
* Attach Sunday songs
* Rehearsal date/time
* Rehearsal notes

### WhatsApp

* Generate Sunday message
* Share to WhatsApp

### History

* Past Sunday services
* Song usage history
* Member assignments

---

# 42. Version 2

After the MVP is working:

* Duplicate previous Sunday
* Song usage warnings
* Song recommendations
* Practice resources
* Rehearsal preparation status
* Notifications
* Announcements
* Favorites
* Personal member dashboard
* Activity history
* Better WhatsApp templates

---

# 43. Version 3

Advanced features:

* Chord transposition
* Advanced statistics
* Automated song recommendations
* Offline-first synchronization
* Advanced PWA functionality
* Personal assignment messages
* Advanced rehearsal management
* Multiple church/band support
* Fine-grained permissions

---

# 44. Core Product Principle

The application should answer these questions immediately:

### What are we singing this Sunday?

### Who is leading each song?

### Who is playing?

### When are we rehearsing?

### What does each person need to practice?

### What has already been played recently?

### How do we send the final plan to WhatsApp?

If the application handles those questions extremely well, it already provides significant value.

The **Sunday Service Planner** should remain the center of the entire product, while the Song Library, Members, Rehearsals, History, and WhatsApp features support that workflow.
