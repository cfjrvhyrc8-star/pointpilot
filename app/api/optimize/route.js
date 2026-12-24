import {NextResponse} from "next/server";
import {checkPilotRequest} from "../../../lib/pilot-server.js";
import {travelportConfigured,travelportStaysConfigured,travelportEnvironment,searchFlights,searchHotels} from "../../../lib/travel-provider.js";

export async function GET(){
  return NextResponse.json({
    ok:true,
    provider:"Travelport",
    flightsConfigured:travelportConfigured(),
    environment:travelportEnvironment(),
    hotelsStatus:"separate_stays_access_required"
  });
}

export async function POST(req){
  try{
    const denied=await checkPilotRequest(req);
    if(denied)return NextResponse.json({status:'error',message:denied.message},{status:denied.status});
    const p=await req.json();

    if(p.mode==="flight"){
      if(!p.origin||!p.destination||!p.departureDate)
        return NextResponse.json({status:"error",message:"Origin, destination and departure date are required."},{status:400});
      if(!/^[A-Za-z]{3}$/.test(p.origin)||!/^[A-Za-z]{3}$/.test(p.destination)||p.origin.toUpperCase()===p.destination.toUpperCase())
        return NextResponse.json({status:"error",message:"Use two different three-letter IATA airport codes."},{status:400});
      if(Number.isNaN(Date.parse(p.departureDate))||(p.returnDate&&(Number.isNaN(Date.parse(p.returnDate))||Date.parse(p.returnDate)<Date.parse(p.departureDate))))
        return NextResponse.json({status:"error",message:"Choose valid travel dates; the return cannot be before departure."},{status:400});

      if(!travelportConfigured())
        return NextResponse.json({
          status:"not_configured",
          message:"Add the Travelport credentials in Vercel Environment Variables to enable live flight search."
        },{status:503});

      const result=await searchFlights(p);

      if(result.status>=200&&result.status<300)
        return NextResponse.json({status:"live",provider:"Travelport",environment:travelportEnvironment(),trackingId:result.trackingId||"",data:result.data});

      const providerMessage=
        result.data?.error_description||
        result.data?.error||
        result.data?.errors?.[0]?.message||
        result.data?.errors?.[0]?.detail||
        result.data?.errors?.[0]?.error_description||
        result.data?.Error?.[0]?.Message||
        result.data?.Error?.[0]?.message||
        result.data?.Result?.Error?.[0]?.Message||
        result.data?.Result?.Error?.[0]?.message||
        result.data?.Result?.errors?.[0]?.message||
        result.data?.detail||
        result.data?.faultstring||
        result.data?.message||
        (result.data ? JSON.stringify(result.data).slice(0,900) : "")||
        "Travelport returned an error.";

      return NextResponse.json({
        status:"provider_error",
        provider:"Travelport",
        code:result.status,
        message:String(providerMessage),
        trackingId:result.trackingId||"",
        retryable:result.status===429||result.status>=500
      },{status:502});
    }

    if(p.mode==="hotel"){
      if(!travelportStaysConfigured()){
        return NextResponse.json({
          status:"not_configured",
          message:"Travelport Stays access is not provisioned/configured yet."
        },{status:503});
      }

      const result=await searchHotels(p);

      if(result.status>=200&&result.status<300){
        return NextResponse.json({
          status:"live",
          provider:"Travelport Stays",
          trackingId:result.trackingId||"",
          environment:travelportEnvironment(),data:result.data
        });
      }

      const providerMessage=
        result.data?.error_description||
        result.data?.error||
        result.data?.errors?.[0]?.message||
        result.data?.errors?.[0]?.detail||
        result.data?.Error?.[0]?.Message||
        result.data?.Error?.[0]?.message||
        result.data?.detail||
        result.data?.faultstring||
        result.data?.message||
        (result.data ? JSON.stringify(result.data).slice(0,900) : "")||
        "Travelport Stays returned an error.";

      return NextResponse.json({
        status:"provider_error",
        provider:"Travelport Stays",
        code:result.status,
        trackingId:result.trackingId||"",
        message:String(providerMessage),
        retryable:result.status===429||result.status>=500
      },{status:502});
    }

    return NextResponse.json({status:"error",message:"Unknown search mode."},{status:400});
  }catch(e){
    return NextResponse.json({
      status:"error",
      message:e?.name==="AbortError"?"Travelport did not respond in time. Please try again shortly.":(e?.message||"Unexpected server error")
    },{status:500});
  }
}
