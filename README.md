# LiquidityFlow

### Invoice Financing and Supply Chain Finance Platform

LiquidityFlow is a web-based invoice financing platform designed to connect suppliers, buyers, and financial institutions through a single system. It provides a structured marketplace where suppliers can upload invoices, financiers can place competitive bids to finance them, and buyers can settle their outstanding payments.

The platform aims to make invoice financing more accessible and efficient by bringing the entire process online. Instead of suppliers having to wait until an invoice reaches its due date to receive payment, they can get early access to funds by accepting financing offers from registered financiers.

LiquidityFlow provides separate dashboards for different user roles, allowing each participant to manage their activities, monitor transactions, and track the status of invoices and financing deals.

## Features

### 1. Multi-Role User Management

LiquidityFlow supports four different user roles, each with its own dashboard and functionalities.

**Supplier**
- Register and manage a supplier account.
- Upload invoices associated with registered buyers.
- Track uploaded invoices and their verification status.
- View financing bids received from different financiers.
- Accept or reject financing offers.
- Monitor active financing deals and settlement details.
- Update profile information and bank account details.

**Buyer**
- Register a buyer account and provide company information.
- View invoices submitted by suppliers.
- Verify invoices or reject them with remarks.
- View outstanding payment obligations.
- Track settlement deadlines and payment status.
- Complete payments for financed invoices.

**Financier**
- Register as a bank, NBFC, fund, or other financial institution.
- Apply for an account with a specified capital limit.
- Browse invoices available for financing.
- Place bids by specifying a discount rate.
- View and manage previously submitted bids.
- Withdraw pending bids.
- Monitor accepted deals and financing performance.
- Track available capital and overall portfolio performance.
- Add capital to the financing account.

**Administrator**
- Access an overview of the platform.
- Review pending financier registrations.
- Approve or reject financier applications.
- View registered suppliers, buyers, and financiers.
- Monitor invoice and financing activity.
- Access platform-wide analytics and transaction statistics.

### 2. Invoice Management

Suppliers can upload invoices by providing the invoice number, due date, invoice amount, and associated buyer.

Every newly uploaded invoice is initially assigned a pending verification status. The buyer can review the invoice and either verify or reject it.

Once verified, the invoice becomes available in the financing marketplace, where registered financiers can evaluate it and submit their offers.

The platform maintains different invoice statuses:

- `PENDING_VERIFICATION`: Waiting for buyer verification.
- `OPEN_BID`: Verified and available for financing bids.
- `FINANCED`: A financing bid has been accepted.
- `SETTLED`: The corresponding payment has been completed.
- `REJECTED`: The invoice has been rejected.

### 3. Invoice Financing Marketplace

The financing marketplace allows multiple financiers to compete for the opportunity to finance an invoice.

Financiers can browse available invoices and submit bids by specifying their desired discount rate.

The offered financing amount is calculated using the invoice amount and discount rate:

**Financed Amount = Invoice Amount × (1 - Discount Rate / 100)**

For example, if an invoice is worth $100,000 and a financier offers a discount rate of 5%, the supplier receives $95,000 in financing.

This allows suppliers to compare offers and select the financing arrangement that best suits their requirements.

### 4. Bid Management

The platform provides a complete bidding workflow.

- Financiers can submit bids on verified invoices.
- Suppliers can view all bids received for their invoices.
- Suppliers can accept or reject pending bids.
- Financiers can withdraw bids that have not yet been accepted.
- Once a bid is accepted, the system creates a financing deal.

The database also includes a stored procedure to handle bid acceptance, deal creation, invoice status updates, settlement generation, and financier capital adjustments.

### 5. Financing Deals and Settlements

After a supplier accepts a bid, a financing deal is created between the supplier and the financier.

The buyer is then responsible for settling the original invoice amount by its due date.

The platform maintains settlement records containing the settlement amount, due date, payment date, and settlement status.

Settlement statuses include:

- `PENDING`: Payment has not yet been completed.
- `PAID`: Payment has been completed within the due date.
- `LATE`: Payment has been completed after the due date.

The current implementation applies a 5% additional charge when a settlement is processed after its due date.

Once payment is processed, the financier's available capital is updated and the associated invoice is marked as settled.

### 6. Portfolio and Financial Analytics

Financiers can monitor their financing activities through portfolio information.

The platform tracks:

- Total amount invested in financing deals.
- Original invoice value.
- Amount paid to suppliers.
- Gross profit from financing transactions.
- Discount rate associated with each deal.
- Deal dates and settlement statuses.
- Available capital and capital limits.

The administrator also has access to platform-wide analytics, including invoice counts, active financing opportunities, completed deals, total financing volume, average financing yield, and pending or late settlements.

## Technology Stack

### Frontend
- **React 19:** Used to build the interactive user interface and role-based dashboards.
- **Vite:** Provides the frontend development server and production build tooling.
- **JavaScript (JSX):** Used for application logic and reusable UI components.
- **CSS:** Used for styling and layout.

### Backend
- **Python:** Handles the application's backend logic.
- **FastAPI:** Provides REST API endpoints for communication between the frontend and backend.
- **PyMySQL:** Connects the Python backend to the MySQL database.
- **Pydantic:** Handles request validation and data models.
- **Uvicorn:** Runs the FastAPI application.

### Database
- **MySQL:** Stores user information, invoices, bids, financing deals, and settlement records.
- **Stored Procedures:** Handle important financing operations, including bid acceptance and deal creation.
- **Triggers:** Support automatic bid amount calculation and prevent duplicate financing under the defined database logic.

## Project Structure

```text
Liquidity-Flow/
│
└── InvoiceProject/
    │
    ├── database/
    │   └── schema.sql
    │
    ├── invoice-ui/
    │   ├── public/
    │   ├── src/
    │   │   ├── assets/
    │   │   ├── App.jsx
    │   │   ├── App.css
    │   │   ├── index.css
    │   │   └── main.jsx
    │   │
    │   ├── package.json
    │   ├── package-lock.json
    │   └── vite.config.js
    │
    └── main.py
```

### Important Files

- `main.py`: Contains the FastAPI backend, database connectivity, request models, authentication, registration, invoice management, bidding operations, financing deals, settlements, and administrative endpoints.
- `database/schema.sql`: Contains the SQL definitions for database tables, triggers, stored procedures, and sample records.
- `invoice-ui/src/App.jsx`: Contains the main React application, including authentication, navigation, and the four role-based dashboards.
- `invoice-ui/src/index.css`: Contains global styling and typography.
- `invoice-ui/package.json`: Defines frontend dependencies and development scripts.

## Installation and Setup

Follow the steps below to run LiquidityFlow locally.

### Prerequisites

Make sure the following are installed:

- Python 3.10 or later
- Node.js and npm
- MySQL Server
- Git

### 1. Clone the Repository

```bash
git clone <repository-url>
cd Liquidity-Flow/InvoiceProject
```

### 2. Set Up the MySQL Database

Start your MySQL server and open MySQL Workbench or the MySQL command-line client.

Create the database:

```sql
CREATE DATABASE invoice_financing;
USE invoice_financing;
```

Open `database/schema.sql` and execute the database setup statements.

**Note:** The SQL statements in the provided schema file are currently commented out. Uncomment the required database creation, table definitions, trigger, stored procedure, and seed data statements before executing them.

The database includes the following main tables:

- `Supplier`
- `Buyer`
- `Financier`
- `Admin`
- `Invoice`
- `Bid`
- `Financing_Deal`
- `Settlement`

Make sure the trigger and stored procedure are created successfully before using the financing workflow.

### 3. Configure the Backend

From the `InvoiceProject` directory, install the required Python packages:

```bash
pip install fastapi uvicorn pymysql pydantic
```

Open `main.py` and update the database connection settings inside `get_db_connection()` to match your local MySQL configuration.

```python
def get_db_connection():
    return pymysql.connect(
        host="localhost",
        user="root",
        password="YOUR_MYSQL_PASSWORD",
        database="invoice_financing",
        cursorclass=pymysql.cursors.DictCursor
    )
```

Replace `YOUR_MYSQL_PASSWORD` with your actual MySQL password.

### 4. Start the Backend Server

From the `InvoiceProject` directory, run:

```bash
uvicorn main:app --reload
```

The backend will be available at:

```text
http://localhost:8000
```

The automatically generated API documentation is available at:

```text
http://localhost:8000/docs
```

### 5. Set Up the Frontend

Open another terminal and navigate to the frontend directory:

```bash
cd invoice-ui
```

Install the required dependencies:

```bash
npm install
```

Start the Vite development server:

```bash
npm run dev
```

The frontend will be available at:

```text
http://localhost:5173
```

Make sure the backend and MySQL server are running while using the application.

## Application Workflow

The general workflow of LiquidityFlow is as follows:

1. **Registration:** Suppliers, buyers, and financiers create their respective accounts. Financier registrations require administrator approval.
2. **Invoice Upload:** A supplier uploads an invoice and associates it with a registered buyer.
3. **Invoice Verification:** The buyer reviews the submitted invoice and verifies or rejects it.
4. **Bidding:** Once verified, the invoice becomes available to financiers, who can submit financing offers.
5. **Offer Selection:** The supplier reviews the received bids and accepts or rejects an offer.
6. **Deal Creation:** When a bid is accepted, the system creates a financing deal and generates a settlement record for the buyer.
7. **Settlement:** The buyer completes the payment by the due date. The financier's available capital is updated accordingly.

## Demo Credentials

The application includes predefined demo accounts for testing the different user roles.

| Role | Email | Password |
|---|---|---|
| Administrator | admin@liquidityflow.com | admin123 |
| Financier | bank@fincorp.com | bank123 |
| Supplier | abc@traders.com | supplier123 |
| Buyer | contact@megamart.com | buyer123 |

These credentials are intended for local demonstration purposes.

## API Overview

The backend exposes REST endpoints for the major application operations.

| Category | Endpoint | Method |
|---|---|---|
| Authentication | `/login` | POST |
| Registration | `/register/supplier` | POST |
| Registration | `/register/buyer` | POST |
| Registration | `/register/financier` | POST |
| Invoices | `/invoices` | GET |
| Invoices | `/invoices/create` | POST |
| Invoices | `/invoices/verify/{invoice_id}` | POST |
| Invoices | `/invoices/reject/{invoice_id}` | POST |
| Bidding | `/bids` | GET |
| Bidding | `/place-bid` | POST |
| Bidding | `/accept-bid/{bid_id}` | POST |
| Bidding | `/reject-bid/{bid_id}` | POST |
| Bidding | `/withdraw-bid/{bid_id}` | POST |
| Portfolio | `/portfolio` | GET |
| Settlements | `/buyer-debts/{buyer_id}` | GET |
| Settlements | `/settle-invoice/{settlement_id}` | POST |
| Administration | `/admin/users` | GET |
| Administration | `/admin/analytics` | GET |
| Administration | `/admin/approve-financier/{financier_id}` | POST |
| Administration | `/admin/reject-financier/{financier_id}` | POST |

For the complete list of available endpoints and their request formats, refer to the interactive FastAPI documentation at `/docs`.

## Future Improvements

There are several areas where the platform can be extended:

- Integration with real banking and payment gateways for automated fund transfers.
- Stronger authentication using hashed passwords, JWT-based authentication, and role-based access control.
- Invoice document uploads and automated invoice verification.
- Notifications for new bids, accepted offers, and upcoming settlement deadlines.
- More advanced financier analytics and investment performance reports.
- Automated reminders for overdue payments.
- Improved transaction security and audit logging.
- Deployment with a production database and cloud infrastructure.

## Conclusion

LiquidityFlow brings suppliers, buyers, and financiers together through a unified invoice financing marketplace. By digitizing invoice verification, competitive bidding, financing, and settlement tracking, the platform provides a more organized approach to managing short-term business financing.

The project demonstrates the implementation of a full-stack application involving React, FastAPI, and MySQL, along with relational database design, REST API development, and multi-role application workflows.
