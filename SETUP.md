# Branch Locator 2.0: how to go live

1. **Database.** Supabase > SQL Editor > paste `supabase/migrations/20261230000100_branch_locator.sql` > Run.
   It needs the earlier migrations (the `branches` table) to be there already.
2. **Upload.** In the GitHub repository, upload the files in `locations/` over the old folder, and add the SQL file
   to `supabase/migrations/`.
3. **Admin.** Open `.../CRISPY-CHICKEN-ORDER/locations/admin.html` and sign in with your existing admin account.
4. **Check each branch:** pin (then tick "I checked this pin"), status, hours, services, photo.

Until step 1 is done, the public page shows the saved list built into `shared.js`.
If you change branches later, that saved list is only used when the database cannot be reached.

## Decide
- **Khalifa City** and **Al Hudaiba** are loaded but hidden. Tick "Show on the website" if they are open.
- **Al Hudaiba / Al Satwa** are close to each other. Confirm whether they are one branch.
- **MBZ City (ME11)** from the old page is treated as **Shabiya 11**. Confirm.
