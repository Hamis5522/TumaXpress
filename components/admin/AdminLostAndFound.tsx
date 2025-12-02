import React, { useState, useMemo } from 'react';
import { LostItemReport, FoundItemReport, User, LostReportStatus, FoundReportStatus, Shipment, MatchResult } from '../../types';
import Loader from '../Loader';

interface AdminLostAndFoundProps {
    lostReports: LostItemReport[];
    foundReports: FoundItemReport[];
    onConfirmMatch: (lostReportId: string, foundReportId: string) => void;
    findBestMatches: (lostShipment: Shipment, foundItems: FoundItemReport[]) => Promise<MatchResult[]>;
    currentUser: User;
}

const MatchFinderModal: React.FC<{
    isOpen: boolean;
    onClose: () => void;
    lostReport: LostItemReport;
    foundItems: FoundItemReport[];
    onConfirmMatch: (lostReportId: string, foundReportId: string) => void;
    findBestMatches: (lostShipment: Shipment, foundItems: FoundItemReport[]) => Promise<MatchResult[]>;
}> = ({ isOpen, onClose, lostReport, foundItems, onConfirmMatch, findBestMatches }) => {
    const [isLoading, setIsLoading] = useState(false);
    const [matches, setMatches] = useState<MatchResult[]>([]);
    const [error, setError] = useState<string | null>(null);

    const handleFindMatches = async () => {
        setIsLoading(true);
        setError(null);
        setMatches([]);
        try {
            const results = await findBestMatches(lostReport.shipment, foundItems);
            setMatches(results);
        } catch (e) {
            setError("Failed to get matches from AI. Please try again.");
        } finally {
            setIsLoading(false);
        }
    };
    
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white p-6 rounded-lg shadow-xl w-full max-w-2xl max-h-[80vh] flex flex-col">
                <h3 className="font-bold text-lg mb-2 text-slate-800">AI Match Finder</h3>
                <p className="text-sm text-slate-600 mb-4">For Lost Package: <span className="font-mono text-primary">{lostReport.shipment.trackingId}</span></p>
                
                <div className="flex-grow overflow-y-auto pr-2">
                    {!matches.length && !isLoading && !error && (
                        <div className="text-center py-8">
                            <p className="text-slate-500 mb-4">Click below to use AI to find potential matches from the unclaimed items list.</p>
                            <button onClick={handleFindMatches} className="px-6 py-3 bg-secondary text-white font-semibold rounded-lg hover:bg-secondary-dark transition shadow-sm">
                                Find Matches
                            </button>
                        </div>
                    )}

                    {isLoading && <div className="flex justify-center items-center py-8"><Loader /> <span className="ml-2 text-slate-600">Analyzing...</span></div>}
                    {error && <p className="text-center text-error py-8">{error}</p>}
                    
                    {matches.length > 0 && (
                        <div className="space-y-4">
                            <h4 className="font-semibold text-slate-700">Top Matches Found:</h4>
                            {matches.map(match => {
                                const foundItem = foundItems.find(item => item.id === match.foundItemId);
                                if (!foundItem) return null;
                                return (
                                    <div key={match.foundItemId} className="bg-orange-50 p-4 rounded-lg border border-orange-200">
                                        <div className="flex items-start space-x-4">
                                            <img src={foundItem.photoUrl} alt="Found item" className="w-24 h-24 object-cover rounded-md flex-shrink-0" />
                                            <div className="flex-grow">
                                                <div className="flex justify-between items-center">
                                                    <p className="font-bold text-slate-800">Confidence: {match.confidenceScore}%</p>
                                                    <button onClick={() => onConfirmMatch(lostReport.id, foundItem.id)} className="px-3 py-1 text-sm bg-success text-white rounded hover:bg-success/90">
                                                        Confirm Match
                                                    </button>
                                                </div>
                                                <p className="text-sm text-slate-600 mt-1"><strong className="text-slate-700">Reasoning:</strong> {match.reasoning}</p>
                                                <p className="text-xs text-slate-500 mt-2"><strong>Found at:</strong> {foundItem.foundAtLocation} on {new Date(foundItem.foundAt).toLocaleDateString()}</p>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>
                
                <div className="flex justify-end pt-4 border-t mt-4">
                    <button onClick={onClose} className="px-4 py-2 bg-slate-200 text-slate-800 font-semibold rounded-lg hover:bg-slate-300 transition">Close</button>
                </div>
            </div>
        </div>
    );
};

const AdminLostAndFound: React.FC<AdminLostAndFoundProps> = ({ lostReports, foundReports, onConfirmMatch, findBestMatches, currentUser }) => {
    const [selectedLostReport, setSelectedLostReport] = useState<LostItemReport | null>(null);

    const openLostReports = useMemo(() => lostReports.filter(r => r.status === LostReportStatus.OPEN), [lostReports]);
    const unclaimedFoundReports = useMemo(() => foundReports.filter(r => r.status === FoundReportStatus.UNCLAIMED), [foundReports]);

    return (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Lost Reports Column */}
            <div className="bg-white p-6 rounded-lg shadow-sm border space-y-4">
                <h2 className="text-xl font-bold text-slate-800">Open Lost Reports ({openLostReports.length})</h2>
                <div className="max-h-[60vh] overflow-y-auto space-y-3 pr-2">
                    {openLostReports.length > 0 ? openLostReports.map(report => (
                        <div key={report.id} className="bg-red-50 p-4 rounded-lg border border-red-200">
                            <p className="font-bold font-mono text-error-text">{report.shipment.trackingId}</p>
                            <p className="text-sm text-slate-600">"{report.shipment.packageDetails.description}"</p>
                            <p className="text-xs text-slate-500 mt-2">Reported on: {new Date(report.reportedAt).toLocaleDateString()}</p>
                            <button 
                                onClick={() => setSelectedLostReport(report)}
                                className="mt-3 w-full px-4 py-2 bg-primary text-white text-sm font-semibold rounded-lg hover:bg-primary-hover transition"
                            >
                                Find Match
                            </button>
                        </div>
                    )) : <p className="text-slate-500 text-center py-4">No open lost reports.</p>}
                </div>
            </div>

            {/* Found Items Column */}
            <div className="bg-white p-6 rounded-lg shadow-sm border space-y-4">
                <h2 className="text-xl font-bold text-slate-800">Unclaimed Found Items ({unclaimedFoundReports.length})</h2>
                <div className="max-h-[60vh] overflow-y-auto space-y-3 pr-2">
                    {unclaimedFoundReports.length > 0 ? unclaimedFoundReports.map(report => (
                        <div key={report.id} className="bg-green-50 p-4 rounded-lg border border-green-200 flex items-start space-x-4">
                           <img src={report.photoUrl} alt="Found item" className="w-20 h-20 object-cover rounded-md flex-shrink-0" />
                           <div className="flex-grow">
                             <p className="text-sm font-semibold text-slate-700">{report.description}</p>
                             <p className="text-xs text-slate-500 mt-1">Found at: {report.foundAtLocation}</p>
                             <p className="text-xs text-slate-500">Date: {new Date(report.foundAt).toLocaleDateString()}</p>
                           </div>
                        </div>
                    )) : <p className="text-slate-500 text-center py-4">No unclaimed items reported.</p>}
                </div>
            </div>

            {selectedLostReport && (
                <MatchFinderModal
                    isOpen={!!selectedLostReport}
                    onClose={() => setSelectedLostReport(null)}
                    lostReport={selectedLostReport}
                    foundItems={unclaimedFoundReports}
                    onConfirmMatch={(lostId, foundId) => {
                        onConfirmMatch(lostId, foundId);
                        setSelectedLostReport(null);
                    }}
                    findBestMatches={findBestMatches}
                />
            )}
        </div>
    );
};

export default AdminLostAndFound;
