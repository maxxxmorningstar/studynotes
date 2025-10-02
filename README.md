# Firebase Studio

This is a NextJS starter in Firebase Studio.

To get started, take a look at src/app/page.tsx.

## Sending Email with Gmail

This project uses Nodemailer to send emails through a Next.js API route. To make it work, you need to configure your Gmail account and credentials.

### Step 1: Create a Google App Password

Because you'll be sending email programmatically, you can't use your regular Google password. You need to generate a special "App Password".

1.  Go to your Google Account settings: [https://myaccount.google.com/](https://myaccount.google.com/)
2.  Navigate to the **Security** tab.
3.  Under "How you sign in to Google," find **2-Step Verification** and make sure it's turned on. You can't create an App Password without it.
4.  Once 2-Step Verification is enabled, go back to the Security tab and find **App passwords**.
5.  Click on it, and you may be asked to sign in again.
6.  Under "Select app," choose **Mail**.
7.  Under "Select device," choose **Other (Custom name)**. Give it a name like "Firebase Studio App".
8.  Click **Generate**.
9.  You will see a 16-character password in a yellow box. **Copy this password immediately.** This is your App Password. You won't be able to see it again.

### Step 2: Set Environment Variables

You need to create a local environment file to store your Gmail username and the App Password you just generated.

1.  In the root of your project, create a new file named `.env.local`.
2.  Add the following lines to this file, replacing the placeholder values with your actual Gmail address and the 16-character App Password:

    ```
    GMAIL_USER=your-email@gmail.com
    GMAIL_PASS=your-16-character-app-password
    NEXT_PUBLIC_URL=http://localhost:9002
    ```

### Step 3: Restart Your Development Server

After creating the `.env.local` file, you must **stop and restart** your Next.js development server for the new environment variables to be loaded.

Your application should now be able to send emails. The frontend is already configured to send a POST request to the `/api/send` endpoint.
