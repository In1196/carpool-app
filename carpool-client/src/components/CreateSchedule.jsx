import { useEffect, useState } from "react";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import './createSchedule.css'
import { eachDayOfInterval, isSameDay } from "date-fns";
import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';


export default function CreateSchedule({ selectedDates, setSelectedDates }) {

    const [startDate, setStartDate] = useState(new Date());
    const [endDate, setEndDate] = useState(new Date());
    const [weekSelect, setWeekSelect] = useState([]);

    const createRange = (e) => {
        e.preventDefault();
        if (startDate && endDate) {
            const range = eachDayOfInterval({
                start: startDate,
                end: endDate
            });
            setSelectedDates(range);
        } else {
            console.error("Please select both start and end dates.");
        }
    }

    const handleWeekdayToggle = (e, newWeekSelect) => {
        let newWeekNumbers = newWeekSelect.map(d => Number(d));
        let day = newWeekNumbers.find(d => !weekSelect.includes(d)) ??
            weekSelect.find(d => !newWeekNumbers.includes(d));

        if (weekSelect.includes(day)) {
            setWeekSelect(weekSelect.filter(d => d !== day));
            setSelectedDates(selectedDates.filter(date => date.getDay() !== day));
        } else {
            setWeekSelect(newWeekNumbers);
            const theRange = eachDayOfInterval({
                start: startDate,
                end: endDate
            });
            const newDates = theRange.filter(date =>
                date.getDay() === day ||
                selectedDates.some(d => isSameDay(d, date)));
            setSelectedDates(newDates);
        }
    };

    useEffect(() => {
    }, [selectedDates, weekSelect]);

    return (
        <div className="schedule-builder">
            <div className="schedule-builder-copy">
                <h3>Set your schedule</h3>
                <p>Choose your date range, then select the days you’ll be riding.</p>
                <div className="date-range">
                    <div className="field"><label htmlFor="schedule-start">Start date</label><DatePicker id="schedule-start" selected={startDate} onChange={date => setStartDate(date)} /></div>
                    <div className="field"><label htmlFor="schedule-end">End date</label><DatePicker id="schedule-end" selected={endDate} onChange={date => setEndDate(date)} /></div>
                </div>
                <span className="field-label">Repeat on</span>
                <div className="toggleButtonDiv">
                    <ToggleButtonGroup value={weekSelect} onChange={handleWeekdayToggle} aria-label="Days of the week">
                        <ToggleButton value={0} aria-label="Sunday">Su</ToggleButton>
                        <ToggleButton value={1} aria-label="Monday">Mo</ToggleButton>
                        <ToggleButton value={2} aria-label="Tuesday">Tu</ToggleButton>
                        <ToggleButton value={3} aria-label="Wednesday">We</ToggleButton>
                        <ToggleButton value={4} aria-label="Thursday">Th</ToggleButton>
                        <ToggleButton value={5} aria-label="Friday">Fr</ToggleButton>
                        <ToggleButton value={6} aria-label="Saturday">Sa</ToggleButton>
                    </ToggleButtonGroup>
                </div>
                <button className="button button-secondary select-all-days" type="button" onClick={createRange}>Select all days</button>
            </div>
            <div className="schedule-calendar">
                <div className="calendar-caption"><strong>Your dates</strong><span>{selectedDates?.length || 0} selected</span></div>
                <div className="datepicker-inline-wrapper">
                    <DatePicker
                        selectedDates={selectedDates}
                        selectsMultiple
                        onChange={(date) => setSelectedDates(date)}
                        minDate={startDate}
                        maxDate={endDate}
                        shouldCloseOnSelect={false}
                        inline
                    >
                    </DatePicker>
                </div>
                <p>Click a date to add or remove it.</p>
            </div>
        </div>
    )
}