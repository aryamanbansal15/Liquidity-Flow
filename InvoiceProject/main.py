from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import pymysql
from pydantic import BaseModel
from typing import Optional
from datetime import date

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_methods=["*"],
    allow_headers=["*"],
)

def get_db_connection():
    return pymysql.connect(
        host="localhost",
        user="root",
        password="password",
        database="invoice_financing",
        cursorclass=pymysql.cursors.DictCursor
    )

# ─── MODELS ───────────────────────────────────────────────────────────────────

class BidRequest(BaseModel):
    invoice_id: int
    discount_rate: float
    financier_id: int

class LoginRequest(BaseModel):
    email: str
    password: str

class RegisterSupplierRequest(BaseModel):
    name: str
    email: str
    password: str
    bank_account: str

class RegisterBuyerRequest(BaseModel):
    company_name: str
    email: str
    password: str
    credit_rating: Optional[str] = "B"

class RegisterFinancierRequest(BaseModel):
    organization_name: str
    email: str
    password: str
    financier_type: str
    capital_limit: float

class InvoiceRequest(BaseModel):
    invoice_number: str
    due_date: str
    invoice_amount: float
    supplier_id: int
    buyer_id: int

class VerifyInvoiceRequest(BaseModel):
    remark: Optional[str] = ""

class UpdateCapitalRequest(BaseModel):
    amount: float

class UpdateProfileRequest(BaseModel):
    name: Optional[str] = None
    bank_account: Optional[str] = None

# ─── AUTH ─────────────────────────────────────────────────────────────────────

@app.post("/login")
def login(request: LoginRequest):
    conn = get_db_connection()
    try:
        with conn.cursor() as cursor:
            cursor.execute("SELECT admin_id as id, name FROM Admin WHERE email=%s AND password=%s", (request.email, request.password))
            user = cursor.fetchone()
            if user: return {"status": "success", "role": "admin", "user": user}

            cursor.execute("SELECT financier_id as id, organization_name as name, approval_status FROM Financier WHERE email=%s AND password=%s", (request.email, request.password))
            user = cursor.fetchone()
            if user:
                if user['approval_status'] == 'PENDING':
                    return {"status": "error", "message": "Your account is pending admin approval."}
                if user['approval_status'] == 'REJECTED':
                    return {"status": "error", "message": "Your financier application was rejected."}
                return {"status": "success", "role": "financier", "user": {"id": user["id"], "name": user["name"]}}

            cursor.execute("SELECT supplier_id as id, name FROM Supplier WHERE email=%s AND password=%s", (request.email, request.password))
            user = cursor.fetchone()
            if user: return {"status": "success", "role": "supplier", "user": user}

            cursor.execute("SELECT buyer_id as id, company_name as name FROM Buyer WHERE email=%s AND password=%s", (request.email, request.password))
            user = cursor.fetchone()
            if user: return {"status": "success", "role": "buyer", "user": user}

            return {"status": "error", "message": "Invalid email or password"}
    finally:
        conn.close()

# ─── REGISTRATION ─────────────────────────────────────────────────────────────

@app.post("/register/supplier")
def register_supplier(r: RegisterSupplierRequest):
    conn = get_db_connection()
    try:
        with conn.cursor() as cursor:
            cursor.execute("INSERT INTO Supplier (name, email, password, bank_account) VALUES (%s,%s,%s,%s)",
                           (r.name, r.email, r.password, r.bank_account))
        conn.commit()
        return {"status": "success", "message": "Supplier registered successfully!"}
    except Exception as e:
        return {"status": "error", "message": str(e)}
    finally:
        conn.close()

@app.post("/register/buyer")
def register_buyer(r: RegisterBuyerRequest):
    conn = get_db_connection()
    try:
        with conn.cursor() as cursor:
            cursor.execute("INSERT INTO Buyer (company_name, email, password, credit_rating) VALUES (%s,%s,%s,%s)",
                           (r.company_name, r.email, r.password, r.credit_rating))
        conn.commit()
        return {"status": "success", "message": "Buyer registered successfully!"}
    except Exception as e:
        return {"status": "error", "message": str(e)}
    finally:
        conn.close()

@app.post("/register/financier")
def register_financier(r: RegisterFinancierRequest):
    conn = get_db_connection()
    try:
        with conn.cursor() as cursor:
            cursor.execute("""INSERT INTO Financier (organization_name, email, password, financier_type, capital_limit, available_capital, approval_status)
                              VALUES (%s,%s,%s,%s,%s,%s,'PENDING')""",
                           (r.organization_name, r.email, r.password, r.financier_type, r.capital_limit, r.capital_limit))
        conn.commit()
        return {"status": "success", "message": "Registration submitted. Awaiting admin approval."}
    except Exception as e:
        return {"status": "error", "message": str(e)}
    finally:
        conn.close()

# ─── INVOICES ─────────────────────────────────────────────────────────────────

@app.get("/invoices")
def get_invoices():
    conn = get_db_connection()
    try:
        with conn.cursor() as cursor:
            cursor.execute("""
                SELECT i.*, s.name as supplier_name, b.company_name as buyer_name
                FROM Invoice i
                LEFT JOIN Supplier s ON i.supplier_id = s.supplier_id
                LEFT JOIN Buyer b ON i.buyer_id = b.buyer_id
            """)
            return cursor.fetchall()
    finally:
        conn.close()

@app.get("/invoices/supplier/{supplier_id}")
def get_supplier_invoices(supplier_id: int):
    conn = get_db_connection()
    try:
        with conn.cursor() as cursor:
            cursor.execute("""
                SELECT i.*, b.company_name as buyer_name
                FROM Invoice i
                LEFT JOIN Buyer b ON i.buyer_id = b.buyer_id
                WHERE i.supplier_id = %s
                ORDER BY i.invoice_date DESC
            """, (supplier_id,))
            return cursor.fetchall()
    finally:
        conn.close()

@app.get("/invoices/buyer/{buyer_id}")
def get_buyer_invoices(buyer_id: int):
    conn = get_db_connection()
    try:
        with conn.cursor() as cursor:
            cursor.execute("""
                SELECT i.*, s.name as supplier_name
                FROM Invoice i
                LEFT JOIN Supplier s ON i.supplier_id = s.supplier_id
                WHERE i.buyer_id = %s
                ORDER BY i.invoice_date DESC
            """, (buyer_id,))
            return cursor.fetchall()
    finally:
        conn.close()

@app.post("/invoices/create")
def create_invoice(r: InvoiceRequest):
    conn = get_db_connection()
    try:
        with conn.cursor() as cursor:
            # Validate buyer exists
            cursor.execute("SELECT buyer_id FROM Buyer WHERE buyer_id = %s", (r.buyer_id,))
            if not cursor.fetchone():
                return {"status": "error", "message": "Buyer not found. Invoice must have a valid buyer."}
            today = date.today().isoformat()
            cursor.execute("""
                INSERT INTO Invoice (invoice_number, invoice_date, due_date, invoice_amount, status, supplier_id, buyer_id)
                VALUES (%s, %s, %s, %s, 'PENDING_VERIFICATION', %s, %s)
            """, (r.invoice_number, today, r.due_date, r.invoice_amount, r.supplier_id, r.buyer_id))
        conn.commit()
        return {"status": "success", "message": "Invoice uploaded successfully! Awaiting buyer verification."}
    except Exception as e:
        return {"status": "error", "message": str(e)}
    finally:
        conn.close()

@app.post("/invoices/verify/{invoice_id}")
def verify_invoice(invoice_id: int, r: VerifyInvoiceRequest):
    conn = get_db_connection()
    try:
        with conn.cursor() as cursor:
            cursor.execute("""UPDATE Invoice SET status='OPEN_BID', verification_remark=%s WHERE invoice_id=%s""",
                           (r.remark, invoice_id))
        conn.commit()
        return {"status": "success", "message": "Invoice verified and opened for bidding."}
    except Exception as e:
        return {"status": "error", "message": str(e)}
    finally:
        conn.close()

@app.post("/invoices/reject/{invoice_id}")
def reject_invoice(invoice_id: int, r: VerifyInvoiceRequest):
    conn = get_db_connection()
    try:
        with conn.cursor() as cursor:
            cursor.execute("""UPDATE Invoice SET status='REJECTED', verification_remark=%s WHERE invoice_id=%s""",
                           (r.remark, invoice_id))
        conn.commit()
        return {"status": "success", "message": "Invoice rejected."}
    except Exception as e:
        return {"status": "error", "message": str(e)}
    finally:
        conn.close()

# ─── BIDS ─────────────────────────────────────────────────────────────────────

@app.get("/bids")
def get_bids():
    conn = get_db_connection()
    try:
        with conn.cursor() as cursor:
            query = """
            SELECT b.*, i.invoice_number, i.invoice_amount, i.supplier_id,
                   f.organization_name as financier_name
            FROM Bid b
            JOIN Invoice i ON b.invoice_id = i.invoice_id
            JOIN Financier f ON b.financier_id = f.financier_id
            ORDER BY b.bid_time DESC
            """
            cursor.execute(query)
            return cursor.fetchall()
    finally:
        conn.close()

@app.get("/bids/financier/{financier_id}")
def get_financier_bids(financier_id: int):
    conn = get_db_connection()
    try:
        with conn.cursor() as cursor:
            cursor.execute("""
                SELECT b.*, i.invoice_number, i.invoice_amount, i.due_date
                FROM Bid b
                JOIN Invoice i ON b.invoice_id = i.invoice_id
                WHERE b.financier_id = %s
                ORDER BY b.bid_time DESC
            """, (financier_id,))
            return cursor.fetchall()
    finally:
        conn.close()

@app.post("/place-bid")
def place_bid(request: BidRequest):
    conn = get_db_connection()
    try:
        with conn.cursor() as cursor:
            # Check capital limit
            cursor.execute("SELECT available_capital FROM Financier WHERE financier_id=%s", (request.financier_id,))
            fin = cursor.fetchone()
            cursor.execute("SELECT invoice_amount FROM Invoice WHERE invoice_id=%s", (request.invoice_id,))
            inv = cursor.fetchone()
            if not inv:
                return {"status": "error", "message": "Invoice not found."}
            bid_amount = float(inv['invoice_amount']) * (1 - request.discount_rate / 100)
            if float(fin['available_capital']) < bid_amount:
                return {"status": "error", "message": "Insufficient capital to place this bid."}
            query = "INSERT INTO Bid (discount_rate, offered_amount, invoice_id, financier_id) VALUES (%s, %s, %s, %s)"
            cursor.execute(query, (request.discount_rate, 0, request.invoice_id, request.financier_id))
        conn.commit()
        return {"status": "success", "message": "Bid placed successfully!"}
    except Exception as e:
        return {"status": "error", "message": str(e)}
    finally:
        conn.close()

@app.post("/withdraw-bid/{bid_id}")
def withdraw_bid(bid_id: int):
    conn = get_db_connection()
    try:
        with conn.cursor() as cursor:
            cursor.execute("SELECT bid_status FROM Bid WHERE bid_id=%s", (bid_id,))
            bid = cursor.fetchone()
            if not bid or bid['bid_status'] != 'PENDING':
                return {"status": "error", "message": "Cannot withdraw a bid that is not pending."}
            cursor.execute("UPDATE Bid SET bid_status='WITHDRAWN' WHERE bid_id=%s", (bid_id,))
        conn.commit()
        return {"status": "success", "message": "Bid withdrawn."}
    except Exception as e:
        return {"status": "error", "message": str(e)}
    finally:
        conn.close()

@app.post("/reject-bid/{bid_id}")
def reject_bid(bid_id: int):
    conn = get_db_connection()
    try:
        with conn.cursor() as cursor:
            cursor.execute("UPDATE Bid SET bid_status='REJECTED' WHERE bid_id=%s AND bid_status='PENDING'", (bid_id,))
        conn.commit()
        return {"status": "success", "message": "Bid rejected."}
    except Exception as e:
        return {"status": "error", "message": str(e)}
    finally:
        conn.close()

@app.post("/accept-bid/{bid_id}")
def accept_bid(bid_id: int):
    conn = get_db_connection()
    try:
        with conn.cursor() as cursor:
            cursor.callproc('accept_bid', (bid_id,))
        conn.commit()
        return {"status": "success", "message": "Bid accepted! Funds are on the way."}
    except Exception as e:
        return {"status": "error", "message": str(e)}
    finally:
        conn.close()

# ─── DEALS & SETTLEMENTS ──────────────────────────────────────────────────────

@app.get("/portfolio")
def get_portfolio():
    conn = get_db_connection()
    try:
        with conn.cursor() as cursor:
            query = """
            SELECT
                fd.deal_id, fd.financier_id,
                i.invoice_number,
                i.invoice_amount as original_value,
                fd.financed_amount as price_paid,
                (i.invoice_amount - fd.financed_amount) as gross_profit,
                fd.discount_rate as yield_percent,
                fd.deal_date,
                s.settlement_status
            FROM Financing_Deal fd
            JOIN Invoice i ON fd.invoice_id = i.invoice_id
            LEFT JOIN Settlement s ON fd.deal_id = s.deal_id
            ORDER BY fd.deal_date DESC
            """
            cursor.execute(query)
            return cursor.fetchall()
    finally:
        conn.close()

@app.get("/portfolio/financier/{financier_id}")
def get_financier_portfolio(financier_id: int):
    conn = get_db_connection()
    try:
        with conn.cursor() as cursor:
            query = """
            SELECT
                fd.deal_id,
                i.invoice_number,
                i.invoice_amount as original_value,
                fd.financed_amount as price_paid,
                (i.invoice_amount - fd.financed_amount) as gross_profit,
                fd.discount_rate as yield_percent,
                fd.deal_date,
                s.settlement_status
            FROM Financing_Deal fd
            JOIN Invoice i ON fd.invoice_id = i.invoice_id
            LEFT JOIN Settlement s ON fd.deal_id = s.deal_id
            WHERE fd.financier_id = %s
            ORDER BY fd.deal_date DESC
            """
            cursor.execute(query, (financier_id,))
            return cursor.fetchall()
    finally:
        conn.close()

@app.get("/deals/supplier/{supplier_id}")
def get_supplier_deals(supplier_id: int):
    conn = get_db_connection()
    try:
        with conn.cursor() as cursor:
            cursor.execute("""
                SELECT fd.*, i.invoice_number, i.invoice_amount,
                       f.organization_name as financier_name,
                       s.settlement_status, s.due_date as settlement_due, s.payment_date
                FROM Financing_Deal fd
                JOIN Invoice i ON fd.invoice_id = i.invoice_id
                JOIN Financier f ON fd.financier_id = f.financier_id
                LEFT JOIN Settlement s ON fd.deal_id = s.deal_id
                WHERE fd.supplier_id = %s
                ORDER BY fd.deal_date DESC
            """, (supplier_id,))
            return cursor.fetchall()
    finally:
        conn.close()

@app.get("/stats")
def get_stats():
    conn = get_db_connection()
    try:
        with conn.cursor() as cursor:
            cursor.execute("""
                SELECT
                    COALESCE(SUM(financed_amount), 0) as total_volume,
                    COALESCE(AVG(discount_rate), 0) as avg_discount,
                    (SELECT COUNT(*) FROM Invoice WHERE status = 'OPEN_BID') as active_count
                FROM Financing_Deal
            """)
            return cursor.fetchone()
    finally:
        conn.close()

@app.get("/buyer-debts/{buyer_id}")
def get_buyer_debts(buyer_id: int):
    conn = get_db_connection()
    try:
        with conn.cursor() as cursor:
            query = """
            SELECT s.*, i.invoice_number, i.invoice_amount
            FROM Settlement s
            JOIN Financing_Deal fd ON s.deal_id = fd.deal_id
            JOIN Invoice i ON fd.invoice_id = i.invoice_id
            WHERE s.buyer_id = %s
            ORDER BY s.settlement_status DESC, s.due_date ASC
            """
            cursor.execute(query, (buyer_id,))
            return cursor.fetchall()
    finally:
        conn.close()

@app.post("/settle-invoice/{settlement_id}")
def settle_invoice(settlement_id: int):
    conn = get_db_connection()
    try:
        with conn.cursor() as cursor:
            cursor.execute("SELECT * FROM Settlement WHERE settlement_id = %s", (settlement_id,))
            s = cursor.fetchone()
            today = date.today()
            status = "PAID"
            final_amount = float(s['settlement_amount'])
            if today > s['due_date']:
                status = "LATE"
                final_amount = final_amount * 1.05
            cursor.execute("""
                UPDATE Settlement
                SET settlement_status = %s, payment_date = %s, settlement_amount = %s
                WHERE settlement_id = %s
            """, (status, today, final_amount, settlement_id))
            cursor.execute("""
                UPDATE Financier
                SET available_capital = available_capital + %s
                WHERE financier_id = %s
            """, (final_amount, s['financier_id']))
            cursor.execute("""
                UPDATE Invoice i
                JOIN Financing_Deal fd ON i.invoice_id = fd.invoice_id
                SET i.status = 'SETTLED'
                WHERE fd.deal_id = %s
            """, (s['deal_id'],))
        conn.commit()
        return {"status": "success", "message": f"Payment Processed! Status: {status}"}
    except Exception as e:
        return {"status": "error", "message": str(e)}
    finally:
        conn.close()

# ─── FINANCIER CAPITAL ────────────────────────────────────────────────────────

@app.post("/financier/{financier_id}/add-capital")
def add_capital(financier_id: int, r: UpdateCapitalRequest):
    conn = get_db_connection()
    try:
        with conn.cursor() as cursor:
            cursor.execute("""
                UPDATE Financier
                SET available_capital = available_capital + %s,
                    capital_limit = capital_limit + %s
                WHERE financier_id = %s
            """, (r.amount, r.amount, financier_id))
        conn.commit()
        return {"status": "success", "message": f"Capital increased by ${r.amount:,.0f}"}
    except Exception as e:
        return {"status": "error", "message": str(e)}
    finally:
        conn.close()

@app.get("/financier/{financier_id}/capital")
def get_capital(financier_id: int):
    conn = get_db_connection()
    try:
        with conn.cursor() as cursor:
            cursor.execute("SELECT capital_limit, available_capital FROM Financier WHERE financier_id=%s", (financier_id,))
            return cursor.fetchone()
    finally:
        conn.close()

# ─── SUPPLIER PROFILE ─────────────────────────────────────────────────────────

@app.put("/supplier/{supplier_id}/profile")
def update_supplier_profile(supplier_id: int, r: UpdateProfileRequest):
    conn = get_db_connection()
    try:
        with conn.cursor() as cursor:
            if r.name:
                cursor.execute("UPDATE Supplier SET name=%s WHERE supplier_id=%s", (r.name, supplier_id))
            if r.bank_account:
                cursor.execute("UPDATE Supplier SET bank_account=%s WHERE supplier_id=%s", (r.bank_account, supplier_id))
        conn.commit()
        return {"status": "success", "message": "Profile updated."}
    except Exception as e:
        return {"status": "error", "message": str(e)}
    finally:
        conn.close()

@app.get("/supplier/{supplier_id}/profile")
def get_supplier_profile(supplier_id: int):
    conn = get_db_connection()
    try:
        with conn.cursor() as cursor:
            cursor.execute("SELECT name, email, bank_account FROM Supplier WHERE supplier_id=%s", (supplier_id,))
            return cursor.fetchone()
    finally:
        conn.close()

# ─── ADMIN ────────────────────────────────────────────────────────────────────

@app.get("/admin/pending-financiers")
def get_pending_financiers():
    conn = get_db_connection()
    try:
        with conn.cursor() as cursor:
            cursor.execute("SELECT * FROM Financier WHERE approval_status='PENDING'")
            return cursor.fetchall()
    finally:
        conn.close()

@app.post("/admin/approve-financier/{financier_id}")
def approve_financier(financier_id: int):
    conn = get_db_connection()
    try:
        with conn.cursor() as cursor:
            cursor.execute("UPDATE Financier SET approval_status='APPROVED' WHERE financier_id=%s", (financier_id,))
        conn.commit()
        return {"status": "success", "message": "Financier approved."}
    except Exception as e:
        return {"status": "error", "message": str(e)}
    finally:
        conn.close()

@app.post("/admin/reject-financier/{financier_id}")
def reject_financier(financier_id: int):
    conn = get_db_connection()
    try:
        with conn.cursor() as cursor:
            cursor.execute("UPDATE Financier SET approval_status='REJECTED' WHERE financier_id=%s", (financier_id,))
        conn.commit()
        return {"status": "success", "message": "Financier rejected."}
    except Exception as e:
        return {"status": "error", "message": str(e)}
    finally:
        conn.close()

@app.get("/admin/users")
def get_all_users():
    conn = get_db_connection()
    try:
        with conn.cursor() as cursor:
            cursor.execute("SELECT supplier_id as id, name, email, 'supplier' as role FROM Supplier")
            suppliers = cursor.fetchall()
            cursor.execute("SELECT buyer_id as id, company_name as name, email, 'buyer' as role FROM Buyer")
            buyers = cursor.fetchall()
            cursor.execute("SELECT financier_id as id, organization_name as name, email, approval_status, 'financier' as role FROM Financier")
            financiers = cursor.fetchall()
            return {"suppliers": suppliers, "buyers": buyers, "financiers": financiers}
    finally:
        conn.close()

@app.get("/admin/analytics")
def get_analytics():
    conn = get_db_connection()
    try:
        with conn.cursor() as cursor:
            cursor.execute("""
                SELECT
                    (SELECT COUNT(*) FROM Invoice) as total_invoices,
                    (SELECT COUNT(*) FROM Invoice WHERE status='OPEN_BID') as open_invoices,
                    (SELECT COUNT(*) FROM Invoice WHERE status='FINANCED') as financed_invoices,
                    (SELECT COUNT(*) FROM Invoice WHERE status='SETTLED') as settled_invoices,
                    (SELECT COUNT(*) FROM Bid) as total_bids,
                    (SELECT COUNT(*) FROM Financing_Deal) as total_deals,
                    (SELECT COALESCE(SUM(financed_amount),0) FROM Financing_Deal) as total_volume,
                    (SELECT COALESCE(AVG(discount_rate),0) FROM Financing_Deal) as avg_yield,
                    (SELECT COUNT(*) FROM Settlement WHERE settlement_status='PENDING') as pending_settlements,
                    (SELECT COUNT(*) FROM Settlement WHERE settlement_status='LATE') as late_settlements
            """)
            return cursor.fetchone()
    finally:
        conn.close()

@app.get("/buyers")
def get_buyers():
    conn = get_db_connection()
    try:
        with conn.cursor() as cursor:
            cursor.execute("SELECT buyer_id, company_name FROM Buyer")
            return cursor.fetchall()
    finally:
        conn.close()

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)