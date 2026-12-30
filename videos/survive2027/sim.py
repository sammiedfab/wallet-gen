"""Survive 2027: N100,000 a month in Lagos, one person, one rented room in Ikorodu, job in Ketu.
S = sourced December 2026 price, A = assumption. Rules are fixed before running; the story is the output."""
import json
SALARY=100_000
FARE=750        # S Ikorodu Garage-Ketu usually N700-800 each way
DAYS=22         # A working days
FOOD=[("rice 5kg",7500),      # S N75,000 / 50kg
      ("garri 3 paints",4200),# S N1,400 a paint
      ("eggs 1 crate",5500),  # S Lagos tracker
      ("beans 1 paint",5500), # S median
      ("tomato, pepper, oil, fish, bread",13000)] # A
DATA=3500       # S MTN 7GB
LIGHT=5000      # A prepaid light
HOME=6500       # A gas, soap, water
RENT=300_000    # S listings N200k-400k a year; A due 1 July
FOOD_INF=1.0115 # S forecasts for 2027 run 11.5%-15.9% a year: ~1.15% a month
# one-off events: month -> (label, cost)   all A; dates S where they are holidays
EV={1:[("Transport back to Lagos",12000)],3:[("Sallah, Easter, family",15000)],
    5:[("Friend's wedding, aso ebi",18000)],6:[("Malaria test + drugs",9500)],
    9:[("Sister's school fees",30000)],11:[("Phone screen",22000)],
    12:[("Christmas, sent home",20000)]}
bal=0;debt=0;out=[]
for m in range(1,13):
    L=[];
    def pay(n,c):
        global bal
        c=int(round(c/50)*50);bal-=c;L.append((n,-c,bal))
    bal+=SALARY;L.append(("Salary",SALARY,bal))
    # rule 1: loans are repaid first, up to N25,000 a month
    if debt: 
        r=min(25000,debt);debt-=r;pay("Loan repayment",r)
    # rule 2: austerity level from what is owed / what is coming
    lvl=0 if debt==0 and m<5 else (1 if debt==0 else 2)
    infl=FOOD_INF**m
    pay("Danfo",FARE*2*DAYS*(1 if lvl<2 else .75)*(1 if m<12 else 1.25)) # lvl2: walks part of the way; Dec: last week's fares double (S Dec 2026)
    pay("Food",sum(c for _,c in FOOD)*infl*{0:1,1:.9,2:.7}[lvl])
    pay("Data",DATA if lvl<2 else 1500)
    pay("Light",LIGHT if lvl<2 else 2500)
    pay("Gas, soap, water",HOME*infl)
    for n,c in EV.get(m,[]): pay(n,c)
    if m==7: pay("Rent, 1 year",RENT)
    # rule 3: if below zero, borrow the shortfall + 10% fee, rounded up to N5,000
    if bal<0:
        need=-bal; loan=-(-need//5000)*5000; bal+=loan; debt+=int(loan*1.1); L.append(("Loan",loan,bal))
    out.append(dict(m=m,lvl=lvl,lines=L,bal=bal,debt=debt))
    print(m,"lvl",lvl,"bal",bal,"debt",debt,L)
json.dump(out,open("sim.json","w"),indent=1)
