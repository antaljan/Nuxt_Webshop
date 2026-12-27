export default defineI18nLocale(async (locale) => {
  return {
    $vuetify: {
      input: {
        clear: 'Field clear',
        appendAction: "Action"
      },
      noDataText: "no data",
      dataFooter: {
        itemsPerPageText: "item per page:",
        itemsPerPageAll: "all",
        pageText: "{0}-{1} / {2}",
        firstPage: "first page",
        prevPage: "prevous page",
        nextPage: "next page",
        lastPage: "last page"
      },
      carousel: {
        prev: 'prev',
        next: 'next',
        ariaLabel: {
          delimiter: 'Slide {0} / {1}'
        }
      },
      pagination: {
        ariaLabel: {
          root: "Page navigation"
        }
      }
  },
  menu: {
    home: "Home",
    blog: "Blog",
    products: "Shop",
    questionnaire:"Questionnaire",
    freebies:"Freebies",
    myaccount: "My Account",
    about: "About"
  },
  admin: {
    dashboard: "Admin Dashboard",
    cibersecu: "Cibersecurity",
    Posts: "Edit Blog Posts",
    meta:"META Dashboard",
    leadmagnet: {
      menu:"Lead Magnet Sites"
    },
    blog: {
        title: "Blog editor",
        listTitle: "Blog posts",
        createTitle: "Create new blog post",
        language:"Language",
        editTitle: "Edit blog post",
        form: {
          title: "title",
          subtitle: "subtitle",
          author: "author",
          date: "date",
          slug: "Slug (URL)",
          image: "cover image",
          content: "content",
          uploadImage: "upload image",
          imageHint: "click for upload or pull there"
        },
        actions: {
          create: "Create Blog",
          update: "Update Blog",
          saveSuccess: "Save Succesful!",
          saveError: "Failure by saving!",
          deleteConfirm: "Do you wrilly wat to delete?"
        }
    },
    products: {
      title: "Manage Products",
      listTitle: "Products",
      new: "New Product",
      edit: "Edit",
      delete: "Delete",
      confirmDelete: "Are you sure you want to delete this product?",
      price: "Price",
      actions: "Actions",
      cover: "Cover Image",
      uploadPdf: "Upload PDF",
      existingPdfs: "Existing PDF Files",
      videoUrl: "Video URL (Bunny Stream)",
      fullDescription: "Full Description",
      save: "Save",
      update: "Update",
      cancel: "Cancel",
      menu: "Manage Products",
      language: 'Product Language'
    },
    brand: {
      menu: "Brand Settings",
      primary: "button color",
      background: "background color",
      text: "text color",
      accent: "accent color",
      font: "Font type",
      titlefont: "Title Font type",
      previewTitle: "preview",
      previewText: "so will be looks like your Website witch the actual settings",
      previewButton: "example button",
      customBackground: "Custom Background Color",
      sectionWave: "Section Wave",
      sectionBackground: "Section Background Color",
      sectionWaveColor: "Section Wave Color",
      sectionStyle: "Section Style"
    },
    images: "Manage Images",
    adminSection: "Admin Section",
    users: {
      title: "User management",
      new: "New user",
      edit: "Edit user",
      create: "Create user",
      role: "Rolle",
      confirmDelete: "Do you want wrily delete the user?"
    },
    newsletter: {
      title: "Newsletter management",
      campaigns: "Newsletters",
      subscribers: "Subscribers",
      sendNow: "Send newsletter",
      templates: "Templates",
      newSubscriber: "New subscribers",
      sendDialogTitle: "Newsletter sending",
      stats: {
        totalNewsletters: "Number of Newsletters",
        totalSubscribers: "total subscribers",
        totalOpened: "total opened",
        totalClicks: "total clicks"
      },
      form: {
        subject: "Subject",
        date: "Date"
      }
    },
    coaching: {
      menu:"Coaching times"
    }
  },
  header: {
    login: "Login",
    logout: "Logout",
    admin: "Admin"
  },
  newsletter: {
    subscribeButton: "Subscribe to newsletter",
    firstname: "First Name",
    lastname: "Last Name",
    email: "Email",
    errorName: "Name must be defined",
    errorEmail: "please enter a valid email address",
    errorGdpr: "Please accept the privacy policy!",
    gdpr: {
      before: "I accept the ",
      link: "privacy policy."
    },
    subscribeTitle: "Newsletter Subscription",
    subscribeDescription: "Practical self-development tools, coaching techniques and insights to support your personal growth — shared only when they truly add value. My intention is to offer methods, reflections and guidance that help you live more consciously, navigate challenges with clarity and make decisions with greater confidence. I won’t send unnecessary emails or empty messages. I write only when I can offer something genuinely useful — something that supports you on your journey.",
    warningMessage: "You will receive a confirmation email at your email address shortly. If it doesn't arrive within a few minutes, please check your spam folder and move it to your inbox if found.",
    successMessage: "Successful subscription! Thank you for your trust.",
    errorGeneral: "An error occurred during subscription."
  },
  common: {
    send: "Send",
    cancel: "Cancel",
    edit:"Edit",
    closeEditor: "Close Editor",
    backtohome: "← Back to Home",
    sortBy: "Sort By",
    titleAZ: "Title (A-Z)",
    titleZA: "Title (Z-A)",
    priceLowHigh: "Price (Low → High)",
    priceHighLow: "Price (High → Low)",
    newestFirst: "Newest First",
    oldestFirst: "Oldest First",
    loadMore: "Load More",
    noItemsFound: "No items found.",
    search: "Search",
    priceRange: "Price Range",
    save: "save",
    delete: "delete",
    reset:"reset",
    gdpr:"General Data Protection Regulation (GDPR)",
    agb:"Terms of Service (AGB)",
    impressum:"Imprint",
    user: "User",
    bookings: "My Bookings",
    noBookings: "No active bookings.",
    canceling: "Canceling",
    termin: "Time",
    type: "Type",
    command: "Command",
    completed: "Completed",
    noBooking: "No booking available.",
    booking: "Book a time slot",
    bookingClosed: "The time slot is closed",
    video: "Video",
    downloadableFiles: "Downloadable Files",
    schedulerTitle: "Select Time Slot",
    all:"All",
    language:"language",
    connecttomeeting:"connect",
    sectionStyle:"Section style"
  },
  feedback: {
    title: "Testimonials",
    leaveFeedback: "Leave Feedback",
    feedbackList: "Feedback List",
    form: {
      name: "Name",
      content: "Feedback",
      rating: "Rating",
      submit: "Submit Feedback",
      success: "Thank you for your feedback!",
      tooShort: "Feedback is too short. Please provide at least 20 characters.",
      error: "An error occurred while submitting feedback.",
      open: "Leave Feedback",
      hide: "Hide Form",
      cancel: "Cancel"
    }
  },
  blog: {
    latest: "Latest Blog Posts",
    loading: "Loading...",
    error: "Error loading blog posts.",
    empty: "No posts available in this language.",
    readMore: "Read More",
    viewAll: "View All Posts",
    allPosts: "All Posts",
    backToList: "Back to List"
  },
  products: {
    title: "Products",
    viewDetails: "Details",
    buyFor: "Buy for",
    noProducts: "No products available.",
    price: "Price",
    description: "Description",
    downloadableFiles: "Downloadable Files",
    video: "Video",
    backToList: "Back to List",
    yourproducts: "Your Products",
    loading: "Loading...",
    error: "Error loading products.",
    open: "Open",
    backToDashboard: "Back to Dashboard",
    coachingSessions: "My Coaching Sessions",
    purchaseDetails: "Purchase Details",
    errorMissing: "You do not have permission to access this content or the product is not available.",
    sessions: "Coaching Sessions",
    owned:"owned"
  },
  cart: {
    title: "Shopping Cart",
    empty: "Your cart is empty.",
    total: "Total",
    checkout: "Proceed to Checkout",
    clear: "Clear Cart"
  },
  checkout: {
    successTitle: "Successful Payment",
    successText: "Thank you for your purchase! The products will be available in your user account soon.",
    goToDashboard: "Go to User Dashboard",
    cancelTitle: "Payment Cancelled",
    cancelText: "No charges were made. If you'd like, you can try purchasing again.",
    backToProducts: "Back to Products"
  },
  user: {
    dashboard: "My Account",
    profile: "My Profile",
    products: "My Products",
    productsDescription: "My purchased workshops, videos, and PDFs",
    profileDescription: "Personal data and settings",
    welcome: "Welcome back",
    deleteAccount: "Delete Account",
    deleteAccountConfirm: "Are you sure you want to delete your account?",
    deleteAccountConfirmText: 'The deletion is permanent, and all your data and access will be lost.',
    deleteAccountConfirmButton:"Yes, delete my account",
    linkActiveSoon:"The link will be available soon."
  },
  auth: {
  register: {
    title: "Register",
    firstname: "First name",
    lastname: "Name",
    email: "Email",
    password: "Password",
    adress: "Adress (mandantory for billing)",
    country:"Country",
    zip:"ZIP",
    city:"City",
    street:"Street, Nr.",
    phone: "Phone (optional)",
    button: "Registring",
    haveAccount: "I have already account, log in",
    errors: {
      required: "Please fill all mandantory fields!",
      emailExists: "The email is already registered.",
      general: "Failure by registring.",
      acceptTerms: "To register, you must accept the Terms of Service and Privacy Policy."
    },
    acceptAgb: "I accept the Terms of Service",
    readAgb: "Read Terms of Service",
    acceptGdpr: "I accept the Privacy Policy",
    readGdpr: "Read Privacy Policy",
    acceptNewsletter: "I would like to subscribe to the newsletter",
    disabledTitle:"Registration is currently not available",
    disabledText:"Registration is currently disabled. Please try again later.",
    goToLogin : "Go to Login"
  },
  login: {
    title: "Login",
    email: "Email",
    password: "Password",
    button: "login",
    noAccount: "I do not have account, i will register one.",
    forgotenPsw: "Forgotten Password",
    errors: {
      invalid: "Failure by email or password",
      general: "Failure by login."
    }
  }
},
cookie: {
  message: "This website uses essential cookies and localStorage for functionality.",
  more: "Learn more",
  accept: "Accept"
}
}})
